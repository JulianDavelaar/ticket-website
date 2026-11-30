<script>
	import Disclaimer from '#lib/Disclaimer.svelte';
	import { BEDRIJFSGEGEVENS as w, whatsappLink } from '#lib/bedrijfsgegevens.js';
</script>

<svelte:head>
	<title>Hoe het werkt · {w.handelsnaam}</title>
</svelte:head>

<article class="smalle-pagina">
	<h1>Hoe het werkt</h1>

	<section class="sectie">
		<h2>Wie we zijn</h2>
		<p>
			We regelen tickets voor uitverkochte events via ons netwerk. {w.introductie}
		</p>
	</section>

	<section class="sectie">
		<h2>In vier stappen</h2>
		<ol class="stappen">
			<li>
				<strong>Kies je ticket</strong>
				<span>Bekijk de <a href="/tickets">beschikbare tickets</a> en zet je ticket in je winkelwagen.</span>
			</li>
			<li>
				<strong>Betaal veilig</strong>
				<span>Je betaalt met {w.betaalmethode} via onze betaalprovider Mollie.</span>
			</li>
			<li>
				<strong>Wij leveren</strong>
				<span>We sturen je ticket handmatig, meestal binnen {w.levertijd}.</span>
			</li>
			<li>
				<strong>Je krijgt een mail</strong>
				<span>Direct na je betaling een bevestiging, en daarna een tweede mail met je ticket.</span>
			</li>
		</ol>
	</section>

	<section class="sectie">
		<h2>Lukt het niet?</h2>
		<p>
			Kunnen we je ticket niet leveren, dan krijg je je geld volledig terug.
			We betalen terug binnen {w.terugbetaaltermijn}. Zie <a href="/retour">Herroeping en terugbetaling</a> en de
			<a href="/voorwaarden">voorwaarden</a>.
		</p>
	</section>

	<section class="sectie">
		<h2>Goed om te weten</h2>
		<Disclaimer opvallend />
	</section>

	<section class="sectie">
		<h2>Vragen?</h2>
		<ul class="contactlijst">
			{#if whatsappLink()}
				<li>
					<a href={whatsappLink('Hoi, ik heb een vraag over ')}
						target="_blank" rel="noopener noreferrer">Stuur ons een WhatsApp-bericht</a>
				</li>
			{:else}
				<li>[[WHATSAPP: vul whatsappNummer in src/lib/bedrijfsgegevens.js in, dan verschijnt hier de link]]</li>
			{/if}
			<li>Mail naar <a href="mailto:{w.email}">{w.email}</a></li>
		</ul>
		<p class="zacht">Bereikbaar: {w.bereikbaarheid}</p>
	</section>
</article>

<!--
	NOG IN TE VULLEN OP DEZE PAGINA (/hoe-het-werkt):
	- In src/lib/bedrijfsgegevens.js: introductie, terugbetaaltermijn, bereikbaarheid, whatsappNummer
	  (zonder WhatsApp-nummer staat hier een placeholder)
	Laat nakijken: "geld volledig terug als we niet kunnen leveren" moet overeenkomen met
	/voorwaarden en /retour.
-->
