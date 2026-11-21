<script>
	// Layout van de winkel (alles in de map `(shop)`).
	// De haakjes maken er een "routegroep" van: ze tellen niet mee in de URL.
	// De admin (src/routes/admin) heeft een eigen layout zonder winkelheader.
	let { data, children } = $props();
</script>

<header class="site-header">
	<div class="container header-inhoud">
		<a href="/" class="logo">Ticketdoorverkoop</a>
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
		<p>
			<strong>Let op:</strong> alle tickets op deze site worden doorverkocht. De organisator van
			een evenement kan doorverkochte tickets ongeldig verklaren.
		</p>
	</div>
</footer>
