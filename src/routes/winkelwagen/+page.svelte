<script>
	import { enhance } from '$app/forms';
	import { formatEuro, formatDatum } from '#lib/format.js';

	let { data } = $props();

	function afrekenen() {
		alert('Afrekenen komt in fase 2. Er is niets besteld en niets betaald.');
	}
</script>

<svelte:head>
	<title>Winkelwagen · Ticketdoorverkoop</title>
</svelte:head>

<h1>Winkelwagen</h1>

{#if data.tickets.length === 0}
	<p>Je winkelwagen is leeg. <a href="/">Bekijk de events</a>.</p>
{:else}
	<p class="hint">Je winkelwagen blijft 30 minuten bewaard na je laatste wijziging.</p>

	<ul class="ticketlijst">
		{#each data.tickets as ticket (ticket.id)}
			<li class="ticketregel">
				<span class="ticket-type">
					<a href="/event/{ticket.event.slug}">{ticket.event.naam}</a>
					<small>{formatDatum(ticket.event.datum)} · {ticket.event.locatie}</small>
					<small>{ticket.type}</small>
				</span>
				<span class="prijs">{formatEuro(ticket.verkoopprijs_cent)}</span>

				<form method="POST" action="?/verwijderen" use:enhance>
					<input type="hidden" name="ticket_id" value={ticket.id} />
					<button type="submit" class="secundair">Verwijderen</button>
				</form>
			</li>
		{/each}
	</ul>

	<div class="totaal">
		<span>Totaal</span>
		<span class="prijs">{formatEuro(data.totaalCent)}</span>
	</div>

	<button type="button" class="afrekenen" onclick={afrekenen}>Afrekenen</button>
{/if}
