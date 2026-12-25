<!--
	De homepage: de hele winkel op één pagina. Het menu springt naar de secties hieronder;
	oude adressen (/tickets, /faq …) stuurt src/hooks.server.js door naar dezelfde id's.
	Verander je een id, pas dan ook het menu in +layout.svelte en die lijst aan.
-->
<script>
	import { page } from '$app/state';
	import Seo from '#lib/Seo.svelte';
	import EventKaart from '#lib/EventKaart.svelte';
	import Zoekbalk from '#lib/Zoekbalk.svelte';
	import AanvraagFormulier from '#lib/AanvraagFormulier.svelte';
	import VerkoopFormulier from '#lib/VerkoopFormulier.svelte';
	import NieuwsbriefFormulier from '#lib/NieuwsbriefFormulier.svelte';
	import Beloftes from '#lib/Beloftes.svelte';
	import Stappen from '#lib/Stappen.svelte';
	import TrustBox from '#lib/TrustBox.svelte';
	import { BEDRIJFSGEGEVENS as w, ingevuld, postcodeEnPlaats, whatsappLink } from '#lib/bedrijfsgegevens.js';

	let { data, form } = $props();

	// De schakelaar bestaat uit twee gewone links: #aanvragen en #verkopen. Zo werken het
	// menu, links van andere pagina's en de terugknop vanzelf. Andere # laten de keuze staan.
	let keuze = $state('aanvragen');
	$effect.pre(() => {
		const hash = page.url.hash.slice(1);
		if (hash === 'aanvragen' || hash === 'verkopen') keuze = hash;
	});

	// Gegevens voor Google: wie we zijn, zodat naam, logo en contactgegevens goed getoond worden.
	const googleGegevens = $derived.by(() => {
		const site = page.data.siteUrl;
		const organisatie = {
			'@type': 'Organization',
			'@id': `${site}/#organisatie`,
			name: w.handelsnaam,
			legalName: w.bedrijfsnaam,
			url: `${site}/`,
			logo: `${site}/apple-touch-icon.png`,
			email: w.email,
			telephone: w.telefoon || undefined,
			address: {
				'@type': 'PostalAddress',
				streetAddress: w.adres,
				postalCode: w.postcode,
				addressLocality: w.plaats,
				addressCountry: 'NL'
			}
		};
		const website = {
			'@type': 'WebSite',
			'@id': `${site}/#website`,
			name: w.handelsnaam,
			url: `${site}/`,
			inLanguage: 'nl-NL',
			publisher: { '@id': organisatie['@id'] }
		};
		// "<" escapen, zodat tekst nooit het script-blok kan afsluiten
		return JSON.stringify({ '@context': 'https://schema.org', '@graph': [organisatie, website] }).replace(/</g, '\\u003c');
	});
</script>

<Seo
	titel="Tickets voor uitverkochte events kopen | {w.handelsnaam}"
	omschrijving="Uitverkocht? Bij {w.handelsnaam} koop je tickets voor uitverkochte festivals, concerten, theater en sport. Veilig betalen met {w.betaalmethode}, tickets per mail."
	noindex={!!data.zoekterm}
/>

<svelte:head>
	{@html `<script type="application/ld+json">${googleGegevens}</script>`}
</svelte:head>

<section class="hero">
	<h1>{w.heroTitel}</h1>
	<p>{w.heroTekst}</p>
	<Zoekbalk waarde={data.zoekterm} />
</section>

<section class="sectie" id="tickets">
	{#if data.zoekterm}
		<div class="sectie-kop">
			<h2>Resultaten voor “{data.zoekterm}”</h2>
			<a href="/#tickets">Toon alle events</a>
		</div>
	{:else}
		<h2>Komende events</h2>
	{/if}

	{#if data.events.length > 0}
		<ul class="eventstrook">
			{#each data.events as event (event.slug)}
				<li><EventKaart {event} /></li>
			{/each}
		</ul>
	{:else}
		<p>
			{data.zoekterm ? 'Geen events gevonden.' : 'Er staan op dit moment geen events op de site.'}
			<a href="#aanvragen">Vraag tickets aan</a>, dan kijken we wat we kunnen regelen.
		</p>
	{/if}
</section>

<section class="sectie kaart wissel">
	<nav class="schakelaar" aria-label="Kies wat je wilt doen">
		<a href="#aanvragen" id="aanvragen" aria-current={keuze === 'aanvragen'}>Aanvragen</a>
		<a href="#verkopen" id="verkopen" aria-current={keuze === 'verkopen'}>Verkopen</a>
	</nav>

	<div class="paneel" hidden={keuze !== 'aanvragen'}>
		<h2>Tickets aanvragen</h2>
		<p>Staat je event er niet bij of is het uitverkocht? Vertel ons wat je zoekt, dan gaan we voor je op zoek.</p>
		<AanvraagFormulier events={data.aanvraagEvents} vandaag={data.vandaag} resultaat={form?.aanvragen} />
	</div>
	<div class="paneel" hidden={keuze !== 'verkopen'}>
		<h2>Tickets verkopen</h2>
		<p>Kun je toch niet? Wij kopen tickets in. Vertel ons wat je hebt, dan doen we je een voorstel.</p>
		<VerkoopFormulier events={data.aanvraagEvents} vandaag={data.vandaag} resultaat={form?.verkopen} />
	</div>
</section>

<section class="sectie" id="waarom">
	<h2>Waarom {w.handelsnaam}</h2>
	{#if ingevuld(w.introductie)}<p>{w.introductie}</p>{/if}
	<Beloftes />
</section>

<!-- Alleen zichtbaar als toonReviewWidget in bedrijfsgegevens.js aan staat -->
<TrustBox />

<section class="sectie" id="hoe-het-werkt">
	<h2>Hoe het werkt</h2>
	<Stappen />
</section>

<!--
	Alle antwoorden komen uit bedrijfsgegevens.js, /voorwaarden en hoe de site werkt.
	Verandert er iets in de voorwaarden (artikel 5 en 6), controleer dan ook deze vragen.
-->
<section class="sectie faq" id="faq">
	<h2>Veelgestelde vragen</h2>
	<details>
		<summary>Hoe krijg ik mijn tickets?</summary>
		<p>
			Per e-mail, {w.levertijd}. Je krijgt eerst een bevestiging van je betaling; dat is nog geen toegangsbewijs. Je
			tickets komen in een tweede mail.
		</p>
	</details>
	<details>
		<summary>Hoe kan ik betalen en komen er kosten bij?</summary>
		<p>
			Je betaalt met {w.betaalmethode} op de beveiligde betaalpagina van Mollie. Servicekosten: {w.servicekosten}. Je
			betaalt het totaalbedrag dat je in je winkelwagen ziet.
		</p>
	</details>
	<details>
		<summary>Hoe lang blijven tickets in mijn winkelwagen?</summary>
		<p>
			Je winkelwagen blijft 30 minuten bewaard na je laatste wijziging. Zodra je op Afrekenen klikt, houden we je
			tickets 20 minuten voor je vast terwijl je betaalt.
		</p>
	</details>
	<details>
		<summary>Wat als jullie mijn ticket niet kunnen leveren?</summary>
		<p>
			Dan krijg je je geld terug binnen {w.terugbetaaltermijn}, via Mollie naar de rekening of kaart waarmee je hebt
			betaald. Zie <a href="/voorwaarden#niet-leverbaar">artikel 5 van de voorwaarden</a> en
			<a href="/retour">Herroeping en terugbetaling</a>.
		</p>
	</details>
	<details id="geldigheid" open>
		<summary>Kan een doorverkocht ticket ongeldig worden verklaard?</summary>
		<p>
			Ja, dat kan. Wij verkopen tickets door en zijn niet de organisator. De organisator kan doorverkochte tickets
			ongeldig verklaren. Wat dat voor jou betekent, lees je in
			<a href="/voorwaarden#ongeldig">artikel 6 van de voorwaarden</a>.
		</p>
	</details>
</section>

<div class="sectie twee-kolommen">
	<section class="kaart" id="contact">
		<h2>Contact</h2>
		<p>We zijn {w.bereikbaarheid} bereikbaar. Heb je al besteld? Vermeld dan je ordernummer (TM-…) uit je bevestigingsmail.</p>
		<dl class="gegevens">
			<dt>E-mail</dt>
			<dd><a href="mailto:{w.email}">{w.email}</a></dd>
			{#if w.telefoon}
				<dt>Telefoon</dt>
				<dd><a href="tel:{w.telefoon}">{w.telefoon}</a></dd>
			{/if}
			{#if whatsappLink()}
				<dt>WhatsApp</dt>
				<dd><a href={whatsappLink('Hoi, ik heb een vraag over ')} target="_blank" rel="noopener noreferrer">Stuur een bericht</a></dd>
			{/if}
			<dt>Adres</dt>
			<dd>{w.bedrijfsnaam}<br />{w.adres}<br />{postcodeEnPlaats}</dd>
			<dt>KvK</dt>
			<dd>{w.kvkNummer}</dd>
			<dt>Btw</dt>
			<dd>{w.btwNummer}</dd>
		</dl>
	</section>

	<section class="kaart" id="nieuwsbrief">
		<h2>Nieuwsbrief</h2>
		<p>Hoor als eerste wanneer er nieuwe tickets beschikbaar zijn.</p>
		<NieuwsbriefFormulier begin={form?.nieuwsbrief} />
	</section>
</div>
