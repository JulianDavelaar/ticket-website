<script>
	import { enhance } from '$app/forms';
	import { formatEuro, formatDatum } from '#lib/format.js';
	import Disclaimer from '#lib/Disclaimer.svelte';
	import { WINKELGEGEVENS } from '#lib/winkelgegevens.js';

	// `form` bevat wat een action teruggeeft met fail(), bv. { melding: '...' }.
	let { data, form } = $props();
</script>

<svelte:head>
	<title>{data.event.naam} · {WINKELGEGEVENS.winkelnaam}</title>
</svelte:head>

<p><a href="/">← Alle events</a></p>

<h1>{data.event.naam}</h1>
<p class="details">{formatDatum(data.event.datum)} · {data.event.locatie}</p>

{#if form?.melding}
	<p class="melding fout" role="alert">{form.melding}</p>
{/if}

<!-- Bewust hier én in de footer: bezoekers moeten dit zien vóór ze een ticket kiezen. -->
<Disclaimer opvallend />

<h2>Beschikbare tickets</h2>

{#if data.tickets.length === 0}
	<p class="uitverkocht">Er zijn voor dit event geen tickets meer beschikbaar.</p>
{:else}
	<ul class="ticketlijst">
		{#each data.tickets as ticket (ticket.id)}
			<li class="ticketregel">
				<span class="ticket-type">{ticket.type}</span>
				<span class="prijs">{formatEuro(ticket.verkoopprijs_cent)}</span>

				{#if data.idsInWinkelwagen.includes(ticket.id)}
					<a href="/winkelwagen" class="in-winkelwagen">✓ In winkelwagen</a>
				{:else}
					<!-- Gewoon HTML-formulier naar een form action; use:enhance voorkomt alleen een volledige page reload. -->
					<form method="POST" action="?/toevoegen" use:enhance>
						<input type="hidden" name="ticket_id" value={ticket.id} />
						<button type="submit">In winkelwagen</button>
					</form>
				{/if}
			</li>
		{/each}
	</ul>
{/if}
