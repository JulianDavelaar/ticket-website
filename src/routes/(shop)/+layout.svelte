<script>
	// Layout van de winkel (alles in de map `(shop)`).
	// De haakjes maken er een "routegroep" van: ze tellen niet mee in de URL.
	// De admin (src/routes/admin) heeft een eigen layout zonder winkelheader.
	import Disclaimer from '#lib/Disclaimer.svelte';
	import { WINKELGEGEVENS } from '#lib/winkelgegevens.js';

	let { data, children } = $props();
</script>

<header class="site-header">
	<div class="container header-inhoud">
		<a href="/" class="logo">{WINKELGEGEVENS.winkelnaam}</a>
		<a href="/winkelwagen" class="winkelwagen-link">
			Winkelwagen
			{#if data.aantalInWinkelwagen > 0}
				<span class="teller">{data.aantalInWinkelwagen}</span>
			{/if}
		</a>
	</div>
</header>

<main class="container">
	{#if data.verwijderdUitWinkelwagen > 0}
		<p class="melding waarschuwing" role="status">
			{data.verwijderdUitWinkelwagen === 1
				? '1 ticket in je winkelwagen is niet meer beschikbaar en is eruit gehaald.'
				: `${data.verwijderdUitWinkelwagen} tickets in je winkelwagen zijn niet meer beschikbaar en zijn eruit gehaald.`}
		</p>
	{/if}

	{@render children()}
</main>

<footer class="site-footer">
	<div class="container">
		<Disclaimer />
		<nav class="footer-links" aria-label="Informatie">
			<a href="/voorwaarden">Algemene voorwaarden</a>
			<a href="/retour">Herroeping en terugbetaling</a>
			<a href="/privacy">Privacyverklaring</a>
			<a href="/contact">Contact</a>
		</nav>
		<p class="footer-bedrijf">
			{WINKELGEGEVENS.bedrijfsnaam} · KvK {WINKELGEGEVENS.kvkNummer} · btw {WINKELGEGEVENS.btwNummer}
		</p>
	</div>
</footer>
