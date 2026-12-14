<script>
	import { formatDatum, formatLocatie } from '#lib/format.js';
	import { datumBlok } from '#lib/eventkleur.js';
	import EventBeeld from '#lib/EventBeeld.svelte';
	import Badges from '#lib/Badges.svelte';
	import Beloftes from '#lib/Beloftes.svelte';
	import Koopbox from '#lib/Koopbox.svelte';
	import { formatEuro } from '#lib/format.js';
	import { onMount } from 'svelte';
	import Disclaimer from '#lib/Disclaimer.svelte';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';
	import { page } from '$app/state';
	import { bibliotheekFoto, imgBron } from '#lib/afbeeldingen.js';
	import Seo from '#lib/Seo.svelte';
	import { seoTitelVoor, seoOmschrijvingVoor } from '#lib/seo.js';

	// `form` bevat wat een action teruggeeft met fail(), bv. { melding: '...' }.
	let { data, form } = $props();

	const blok = $derived(datumBlok(data.event.datum));

	let uitgeklapt = $state(false);
	/** @type {number | null} echte live-teller, gevuld door de koopbox */
	let kijkers = $state(null);

	// Vaste koopbalk (mobiel) alleen tonen als de koopbox uit beeld is
	/** @type {HTMLElement | undefined} */
	let koopblok = $state();
	let balkZichtbaar = $state(false);
	onMount(() => {
		if (!koopblok) return;
		const kijker = new IntersectionObserver(([e]) => (balkZichtbaar = !e.isIntersecting));
		kijker.observe(koopblok);
		return () => kijker.disconnect();
	});
	// Alinea's: een lege regel in de admin = nieuwe alinea.
	const alineas = $derived(
		(data.event.beschrijving ?? '')
			.split(/\n\s*\n/)
			.map((a) => a.trim())
			.filter(Boolean)
	);

	// SEO: eigen titel/omschrijving uit de admin (of van de AI), anders automatisch
	// en per event uniek (naam, datum en plaats, zie src/lib/seo.js).
	const titel = $derived(data.event.seo_titel || seoTitelVoor(data.event));
	const omschrijving = $derived(data.event.seo_beschrijving || seoOmschrijvingVoor(data.event, alineas[0]));
	const site = $derived(page.data.siteUrl || page.url.origin);
	const eventUrl = $derived(`${site}/event/${data.event.slug}`);
	const fotoAlt = $derived(`${data.event.naam}${data.event.plaats ? ` in ${data.event.plaats}` : ''}`);
	const deelFoto = $derived.by(() => {
		const foto = bibliotheekFoto(data.event.afbeelding);
		return foto ? imgBron(foto).src : null;
	});

	const googleGegevens = $derived.by(() => {
		const foto = bibliotheekFoto(data.event.afbeelding);
		const gegevens = {
			'@context': 'https://schema.org',
			'@type': 'Event',
			name: data.event.naam,
			startDate: data.event.datum,
			eventStatus: 'https://schema.org/EventScheduled',
			eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
			url: eventUrl,
			...(omschrijving ? { description: omschrijving } : {}),
			...(foto ? { image: [new URL(imgBron(foto).src, site).href] } : {}),
			location: {
				'@type': 'Place',
				name: data.event.locatie || data.event.plaats || '',
				address: { '@type': 'PostalAddress', addressLocality: data.event.plaats || '', addressCountry: 'NL' }
			},
			...(data.event.website ? { sameAs: data.event.website } : {}),
			...(data.vanafCent !== null && !data.voorbij
				? {
						offers: {
							'@type': 'Offer',
							url: eventUrl,
							price: (data.vanafCent / 100).toFixed(2),
							priceCurrency: 'EUR',
							availability: 'https://schema.org/InStock'
						}
					}
				: {})
		};
		// Kruimelpad voor Google: Home › Tickets › Event
		const kruimelpad = {
			'@context': 'https://schema.org',
			'@type': 'BreadcrumbList',
			itemListElement: [
				{ '@type': 'ListItem', position: 1, name: 'Home', item: `${site}/` },
				{ '@type': 'ListItem', position: 2, name: 'Tickets', item: `${site}/tickets` },
				{ '@type': 'ListItem', position: 3, name: data.event.naam, item: eventUrl }
			]
		};
		// "<" escapen, zodat tekst uit de database het script-blok nooit kan afsluiten
		return JSON.stringify([gegevens, kruimelpad]).replace(/</g, '\\u003c');
	});
</script>

<Seo {titel} {omschrijving} pad="/event/{data.event.slug}" afbeelding={deelFoto} afbeeldingAlt={fotoAlt} type="article" />

<svelte:head>
	<!-- Gegevens voor Google (schema.org/Event): datum, plaats, prijs en foto in de zoekresultaten -->
	{@html `<script type="application/ld+json">${googleGegevens}</script>`}
</svelte:head>

<p class="terug"><a href="/tickets">← Alle tickets</a></p>

<div class="verkooppagina">
	<!-- ── Links: foto, titel, kerngegevens ── -->
	<header class="vp-kop">
		<div class="vp-foto">
			<EventBeeld
				afbeelding={data.event.afbeelding}
				naam={data.event.naam}
				slug={data.event.slug}
				toonNaam={false}
				alt={fotoAlt}
				sizes="(min-width: 900px) 700px, 100vw"
				voorrang
			/>
			{#if data.badges.nogMaar || data.badges.veelGevraagd}
				<div class="vp-foto-badges"><Badges badges={data.badges} /></div>
			{/if}
		</div>

		<div class="vp-titel">
			<div class="eventkop-datum" aria-hidden="true">
				<span class="weekdag">{blok.weekdag}</span>
				<span class="dag">{blok.dag}</span>
				<span class="maand">{blok.maand}</span>
			</div>
			<div>
				<h1>{data.event.naam} <span class="vp-h1-tickets">tickets</span></h1>
				<ul class="vp-feiten">
					<li><span aria-hidden="true">📅</span> {formatDatum(data.event.datum)}</li>
					<li><span aria-hidden="true">📍</span> {formatLocatie(data.event)}</li>
					{#if !data.voorbij && data.dagenTot > 0 && data.dagenTot <= 365}
						<li class="vp-aftellen">
							<span aria-hidden="true">⏳</span>
							{data.dagenTot === 1 ? 'Morgen!' : `Nog ${data.dagenTot} dagen`}
						</li>
					{/if}
				</ul>
			</div>
		</div>
	</header>

	<!-- ── Rechts (mobiel: direct onder de titel): de koopbox ── -->
	<aside class="vp-koop" bind:this={koopblok}>
		{#if data.voorbij}
			<div class="koopbox"><p><strong>Dit event is al geweest.</strong></p><a href="/tickets" class="knop knop-breed">Bekijk andere events</a></div>
		{:else}
			<Koopbox
				event={data.event}
				dagen={data.dagen}
				vraag={data.vraag}
				maxPerKeer={data.maxPerKeer}
				melding={form?.melding}
				toegevoegd={data.toegevoegd}
				bind:kijkers
			/>
		{/if}
	</aside>

	<!-- ── Links onder de foto: alles wat twijfel wegneemt ── -->
	<div class="vp-inhoud">
		<section class="vp-blok vp-waarom" aria-labelledby="waarom-kop">
			<h2 id="waarom-kop" class="visueel-verborgen">Waarom bij {w.handelsnaam}</h2>
			<Beloftes />
		</section>

		{#if alineas.length > 0}
			<section class="vp-blok" aria-labelledby="over-kop">
				<h2 id="over-kop">Over {data.event.naam}</h2>
				<div class="eventbeschrijving" class:ingeklapt={!uitgeklapt && alineas.length > 1}>
					{#each alineas as alinea, i (i)}
						<p>{alinea}</p>
					{/each}
				</div>
				{#if alineas.length > 1}
					<button type="button" class="tekstknop" onclick={() => (uitgeklapt = !uitgeklapt)} aria-expanded={uitgeklapt}>
						{uitgeklapt ? 'Minder lezen' : 'Lees meer'}
					</button>
				{/if}
				{#if data.event.website}
					<p>
						<a href={data.event.website} target="_blank" rel="noopener noreferrer"
							>Officiële site van het event<span class="visueel-verborgen"> (opent in een nieuw venster)</span> ↗</a
						>
					</p>
				{/if}
			</section>
		{/if}

		<section class="vp-blok" aria-labelledby="stappen-kop">
			<h2 id="stappen-kop">Zo werkt het</h2>
			<ol class="vp-stappen">
				<li><strong>Kies je ticket</strong><span>en het aantal, en klik op Koop nu.</span></li>
				<li><strong>Betaal veilig</strong><span>met {w.betaalmethode}, via Mollie.</span></li>
				<li><strong>Ticket in je mail</strong><span>{w.levertijd}.</span></li>
			</ol>
		</section>

		<section class="vp-blok faq" aria-labelledby="vragen-kop">
			<h2 id="vragen-kop">Veelgestelde vragen</h2>
			<details>
				<summary>Hoe krijg ik mijn tickets?</summary>
				<p>Per e-mail, {w.levertijd} na je betaling. Je krijgt eerst een betaalbevestiging en daarna een mail met je tickets.</p>
			</details>
			<details>
				<summary>Wat als jullie mijn ticket niet kunnen leveren?</summary>
				<p>Dan krijg je je geld terug, binnen {w.terugbetaaltermijn}. Zie <a href="/retour">Herroeping en terugbetaling</a>.</p>
			</details>
			<details>
				<summary>Komen er nog kosten bij?</summary>
				<p>Servicekosten: {w.servicekosten}. Je betaalt het totaal dat je in je winkelwagen ziet.</p>
			</details>
			<details>
				<summary>Zijn dit doorverkochte tickets?</summary>
				<p>
					Ja. Wij zijn niet de organisator. De organisator kan doorverkochte tickets ongeldig verklaren. Wat dat voor
					jou betekent, lees je in <a href="/voorwaarden#ongeldig">artikel 6 van de voorwaarden</a>.
				</p>
			</details>
			<p class="klein"><a href="/faq">Alle vragen</a></p>
		</section>
	</div>
</div>

<!-- Mobiel: vaste balk onderaan zolang de koopbox niet in beeld is (dus ook al vóór je ernaar scrolt) -->
{#if !data.voorbij && data.vanafCent !== null}
	<div class="vp-balk" class:zichtbaar={balkZichtbaar} aria-hidden={!balkZichtbaar}>
		<div>
			<span class="klein zacht">vanaf</span>
			<strong>{formatEuro(data.vanafCent)}</strong>
			{#if (kijkers ?? 0) >= 2}<span class="klein vp-balk-live"><span class="live-stip" aria-hidden="true"></span> {kijkers} kijken nu</span>{/if}
		</div>
		<a href="#kopen" class="knop knop-kopen" tabindex={balkZichtbaar ? 0 : -1}>Koop nu</a>
	</div>
{/if}

<!-- Klein en rustig, maar altijd op de pagina vóór je koopt. -->
<Disclaimer class="disclaimer-onderaan" />
