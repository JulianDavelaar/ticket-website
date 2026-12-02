<script>
	import EventKaart from '#lib/EventKaart.svelte';
	import Vertrouwensbalk from '#lib/Vertrouwensbalk.svelte';
	import Strepen from '#lib/Strepen.svelte';
	import TrustBox from '#lib/TrustBox.svelte';
	import { PLEKKEN, imgBron } from '#lib/afbeeldingen.js';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data } = $props();

	// Sfeerfoto's in de hero: zie PLEKKEN in src/lib/afbeeldingen.js
	const groot = PLEKKEN.heroGroot;
	const klein = PLEKKEN.heroKlein;
</script>

<svelte:head>
	<title>{w.handelsnaam} – {w.heroTitel}</title>
	<meta name="description" content="{w.heroTitel}. {w.heroTekst}" />
</svelte:head>

<section class="hero">
	<div class="hero-tekst">
		<h1>{w.heroTitel}</h1>
		<p>{w.heroTekst}</p>

		<form class="zoekbalk" method="GET" action="/tickets" role="search">
			<label for="zoek" class="visueel-verborgen">Zoek een event of locatie</label>
			<input id="zoek" name="q" type="search" placeholder="Zoek event of plaats" autocomplete="off" />
			<button type="submit" class="knop">Zoeken</button>
		</form>
		<a href="/tickets" class="hero-link">Of bekijk alle tickets →</a>
	</div>

	<div class="hero-beeld">
		<Strepen hoek="rechtsboven" class="strepen-hero" />
		{#if groot}
			{@const b = imgBron(groot)}
			<img
				class="hero-foto"
				src={b.src}
				srcset={b.srcset}
				sizes={b.srcset ? '(min-width: 900px) 520px, 100vw' : undefined}
				width={b.width}
				height={b.height}
				alt={groot.alt}
				fetchpriority="high"
			/>
		{/if}
		{#if klein}
			{@const b = imgBron(klein)}
			<img
				class="hero-foto-klein"
				src={b.src}
				srcset={b.srcset}
				sizes={b.srcset ? '240px' : undefined}
				width={b.width}
				height={b.height}
				alt={klein.alt}
				loading="lazy"
			/>
		{/if}
	</div>
</section>

<Vertrouwensbalk />

<section class="sectie sectie-met-strepen">
	<Strepen hoek="rechtsboven" class="strepen-klein" />
	<div class="sectie-kop">
		<h2>Komende events</h2>
		<a href="/tickets" class="knop knop-rustig knop-klein">Alle tickets</a>
	</div>

	{#if data.events.length === 0}
		<p>Er staan op dit moment geen events op de site.</p>
	{:else}
		<ul class="kaartenraster">
			{#each data.events as event (event.slug)}
				<li><EventKaart {event} /></li>
			{/each}
		</ul>
	{/if}
</section>

<!-- Alleen zichtbaar als toonReviewWidget in bedrijfsgegevens.js aan staat -->
<TrustBox />

<section class="sectie aanvraag-blok">
	<h2>Staat jouw event er niet bij?</h2>
	<p>Laat het ons weten, dan kijken we of we tickets kunnen regelen.</p>
	<a href="/aanvragen" class="knop">Tickets aanvragen</a>
</section>
