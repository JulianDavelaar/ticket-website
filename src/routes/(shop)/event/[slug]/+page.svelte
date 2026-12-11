<script>
	import { formatDatum, formatLocatie } from '#lib/format.js';
	import { datumBlok } from '#lib/eventkleur.js';
	import EventBeeld from '#lib/EventBeeld.svelte';
	import Badges from '#lib/Badges.svelte';
	import Beloftes from '#lib/Beloftes.svelte';
	import TicketGroepen from '#lib/TicketGroepen.svelte';
	import Disclaimer from '#lib/Disclaimer.svelte';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';
	import { page } from '$app/state';
	import { bibliotheekFoto, imgBron } from '#lib/afbeeldingen.js';
	import Seo from '#lib/Seo.svelte';
	import { seoTitelVoor, seoOmschrijvingVoor } from '#lib/seo.js';

	// `form` bevat wat een action teruggeeft met fail(), bv. { melding: '...' }.
	let { data, form } = $props();

	const blok = $derived(datumBlok(data.event.datum));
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

<header class="eventkop">
	<EventBeeld
		afbeelding={data.event.afbeelding}
		naam={data.event.naam}
		slug={data.event.slug}
		toonNaam={false}
		alt={fotoAlt}
		sizes="(min-width: 1120px) 1120px, 100vw"
		voorrang
	/>
	<div class="eventkop-tekst">
		<div class="eventkop-datum" aria-hidden="true">
			<span class="weekdag">{blok.weekdag}</span>
			<span class="dag">{blok.dag}</span>
			<span class="maand">{blok.maand}</span>
		</div>
		<div>
			<Badges badges={data.badges} />
			<h1>{data.event.naam}</h1>
			<p>{formatDatum(data.event.datum)} · {formatLocatie(data.event)}</p>
		</div>
	</div>
</header>

<div class="eventpagina">
	<div class="eventpagina-hoofd">
		{#if alineas.length > 0 || data.event.website}
			<section class="eventbeschrijving">
				{#each alineas as alinea, i (i)}
					<p>{alinea}</p>
				{/each}
				{#if data.event.website}
					<p>
						<a href={data.event.website} target="_blank" rel="noopener noreferrer"
							>Meer info op de officiële site<span class="visueel-verborgen"> (opent in een nieuw venster)</span> ↗</a
						>
					</p>
				{/if}
			</section>
		{/if}

		<section aria-labelledby="tickets-kop">
			<h2 id="tickets-kop">Tickets</h2>

			{#if form?.melding}
				<p class="melding fout" role="alert">{form.melding}</p>
			{/if}

			{#if data.voorbij}
				<p class="zacht">Dit event is al geweest.</p>
			{:else if data.dagen.length === 0}
				<div class="leeg-blok">
					<p>Er zijn voor dit event op dit moment geen tickets beschikbaar.</p>
					<a href="/aanvragen" class="knop knop-rustig">Laat weten dat je tickets zoekt</a>
				</div>
			{:else}
				<TicketGroepen event={data.event} dagen={data.dagen} />
			{/if}
		</section>
	</div>

	<aside class="eventpagina-zijkant">
		<Beloftes />
	</aside>
</div>

<!-- Klein en rustig, maar altijd op de pagina vóór je koopt. -->
<Disclaimer class="disclaimer-onderaan" />
