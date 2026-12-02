<script>
	import EventKaart from '#lib/EventKaart.svelte';
	import Vertrouwensbalk from '#lib/Vertrouwensbalk.svelte';
	import Strepen from '#lib/Strepen.svelte';
	import { stockfoto, fotoGroot, fotoSrcset } from '#lib/stockfotos.js';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data } = $props();

	// Sfeerfoto's in de hero (zie src/lib/stockfotos.js, categorie 'hero')
	const groot = stockfoto('hero-dansen');
	const klein = stockfoto('hero-vrienden');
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
			<img
				class="hero-foto"
				src={fotoGroot(groot)}
				srcset={fotoSrcset(groot)}
				sizes="(min-width: 900px) 520px, 100vw"
				width={groot.breedte}
				height={groot.hoogte}
				alt={groot.alt}
				fetchpriority="high"
			/>
		{/if}
		{#if klein}
			<img
				class="hero-foto-klein"
				src={fotoGroot(klein)}
				srcset={fotoSrcset(klein)}
				sizes="240px"
				width={klein.breedte}
				height={klein.hoogte}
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

<section class="sectie aanvraag-blok">
	<h2>Staat jouw event er niet bij?</h2>
	<p>Laat het ons weten, dan kijken we of we tickets kunnen regelen.</p>
	<a href="/aanvragen" class="knop">Tickets aanvragen</a>
</section>
