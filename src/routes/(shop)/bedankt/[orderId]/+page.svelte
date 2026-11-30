<script>
	import { formatEuro, formatDatum } from '#lib/format.js';
	import { BEDRIJFSGEGEVENS } from '#lib/bedrijfsgegevens.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>Je bestelling · {BEDRIJFSGEGEVENS.handelsnaam}</title>
	{#if data.fase === 'verwerken'}
		<!-- Zolang de betaling nog niet verwerkt is: elke 3 seconden opnieuw laden. -->
		<meta http-equiv="refresh" content="3" />
	{/if}
</svelte:head>

{#if data.fase === 'betaald'}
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
				<small>{formatDatum(ticket.event.datum)} · {ticket.event.locatie}</small>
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
