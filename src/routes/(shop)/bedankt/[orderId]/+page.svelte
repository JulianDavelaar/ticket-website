<script>
	import Seo from '#lib/Seo.svelte';
	import { formatEuro, formatDatum, formatLocatie } from '#lib/format.js';
	import { BEDRIJFSGEGEVENS, trustpilotReviewLink } from '#lib/bedrijfsgegevens.js';

	let { data } = $props();

	// Na levering: iedereen krijgt de reviewknop, niet alleen tevreden klanten
	// (Trustpilot verbiedt selectief uitnodigen). Verschijnt pas als trustpilotUrl is ingevuld.
	const reviewLink = trustpilotReviewLink();
</script>

<Seo titel="Je bestelling · {BEDRIJFSGEGEVENS.handelsnaam}" noindex />

<svelte:head>
	{#if data.fase === 'verwerken'}
		<!-- Zolang de betaling nog niet verwerkt is: elke 3 seconden opnieuw laden. -->
		<meta http-equiv="refresh" content="3" />
	{/if}
</svelte:head>

{#if data.fase === 'betaald' && data.geleverd}
	<div class="status-blok gelukt">
		<h1>Je tickets zijn verstuurd</h1>
		<p>
			We hebben je tickets naar je e-mailadres gestuurd. Zie je ze niet? Kijk dan even in je spammap, of mail
			ons met je ordernummer.
		</p>
	</div>
	{#if reviewLink}
		<div class="review-blok">
			<p>Hoe was het bestellen bij ons? We horen het graag, ook als er iets beter kan.</p>
			<a href={reviewLink} class="knop" target="_blank" rel="noopener noreferrer"
				>Laat een review achter op Trustpilot<span class="visueel-verborgen"> (opent in een nieuw venster)</span></a
			>
		</div>
	{/if}
{:else if data.fase === 'betaald'}
	<div class="status-blok gelukt">
		<h1>Bedankt voor je bestelling!</h1>
		<p>Je betaling is gelukt. We mailen je tickets zo snel mogelijk handmatig naar je toe.</p>
	</div>
{:else if data.fase === 'betaald_met_probleem'}
	<div class="status-blok waarschuwing">
		<h1>Betaling ontvangen, maar…</h1>
		<p>
			Je betaling is gelukt, maar niet al je tickets waren nog beschikbaar. We nemen contact met je
			op en betalen het verschil terug. De tickets die we wel hebben, mailen we je handmatig.
		</p>
	</div>
{:else if data.fase === 'verwerken'}
	<div class="status-blok" role="status">
		<h1>We verwerken je betaling…</h1>
		<p>Dit duurt meestal een paar seconden. Deze pagina ververst vanzelf.</p>
	</div>
{:else if data.fase === 'mislukt'}
	<div class="status-blok fout">
		<h1>Betaling niet gelukt</h1>
		<p>
			De betaling is geannuleerd, mislukt of verlopen. Er is niets afgeschreven en de tickets zijn
			weer vrijgegeven. <a href="/">Probeer het opnieuw</a>.
		</p>
	</div>
{:else}
	<div class="status-blok">
		<h1>Bestelling terugbetaald</h1>
		<p>Deze bestelling is terugbetaald.</p>
	</div>
{/if}

<h2>Je bestelling</h2>
<p class="ordernummer">Ordernummer: <strong>{data.ordernummer}</strong></p>

<ul class="ticketlijst">
	{#each data.tickets as ticket, i (i)}
		<li class="ticketregel">
			<span class="ticket-type">
				{ticket.event.naam}
				<small>{formatDatum(ticket.event.datum)} · {formatLocatie(ticket.event)}</small>
				<small>{ticket.type}</small>
			</span>
			<span class="prijs">{formatEuro(ticket.verkoopprijsCent)}</span>
		</li>
	{/each}
</ul>

<div class="totaal">
	<span>Totaal</span>
	<span class="prijs">{formatEuro(data.bedragCent)}</span>
</div>
