<script>
	import { enhance } from '$app/forms';
	import { formatEuro, formatDatum } from '#lib/format.js';
	import { eventVerloop, datumBlok } from '#lib/eventkleur.js';
	import Disclaimer from '#lib/Disclaimer.svelte';
	import { BEDRIJFSGEGEVENS } from '#lib/bedrijfsgegevens.js';

	// `form` bevat wat een action teruggeeft met fail(), bv. { melding: '...' }.
	let { data, form } = $props();

	const blok = $derived(datumBlok(data.event.datum));
</script>

<svelte:head>
	<title>{data.event.naam} · {BEDRIJFSGEGEVENS.handelsnaam}</title>
</svelte:head>

<p class="terug"><a href="/tickets">← Alle tickets</a></p>

<header class="eventkop" style:background={eventVerloop(data.event.slug)}>
	<div class="eventkop-datum" aria-hidden="true">
		<span class="weekdag">{blok.weekdag}</span>
		<span class="dag">{blok.dag}</span>
		<span class="maand">{blok.maand}</span>
	</div>
	<div>
		<h1>{data.event.naam}</h1>
		<p>{formatDatum(data.event.datum)} · {data.event.locatie}</p>
	</div>
</header>

{#if form?.melding}
	<p class="melding fout" role="alert">{form.melding}</p>
{/if}

<!-- Bewust hier én in de footer: bezoekers moeten dit zien vóór ze een ticket kiezen. -->
<Disclaimer opvallend />

<h2>Beschikbare tickets</h2>

{#if data.tickets.length === 0}
	<p class="zacht">Er zijn voor dit event geen tickets meer beschikbaar.</p>
	<p><a href="/aanvragen" class="knop knop-rustig">Tickets aanvragen</a></p>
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
						<button type="submit" class="knop knop-kopen">
							In winkelwagen<span class="visueel-verborgen">: {ticket.type}</span>
						</button>
					</form>
				{/if}
			</li>
		{/each}
	</ul>
{/if}
