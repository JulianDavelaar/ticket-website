<script>
	import EventKaart from '#lib/EventKaart.svelte';
	import Vertrouwensbalk from '#lib/Vertrouwensbalk.svelte';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>{w.handelsnaam} – {w.heroTitel}</title>
</svelte:head>

<section class="hero">
	<h1>{w.heroTitel}</h1>
	<p>{w.heroTekst}</p>

	<form class="zoekbalk" method="GET" action="/tickets" role="search">
		<label for="zoek" class="visueel-verborgen">Zoek een event of locatie</label>
		<input id="zoek" name="q" type="search" placeholder="Zoek event of plaats" autocomplete="off" />
		<button type="submit" class="knop">Zoeken</button>
	</form>
	<a href="/tickets" class="hero-link">Of bekijk alle tickets →</a>
</section>

<Vertrouwensbalk />

<section class="sectie">
	<div class="sectie-kop">
		<h2>Komende events</h2>
		<a href="/tickets">Alle tickets</a>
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
	<a href="/aanvragen" class="knop knop-rustig">Tickets aanvragen</a>
</section>
