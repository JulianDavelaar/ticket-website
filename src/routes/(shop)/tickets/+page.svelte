<script>
	import { enhance } from '$app/forms';
	import EventKaart from '#lib/EventKaart.svelte';
	import { formatEuro, formatDatum } from '#lib/format.js';
	import { eventVerloop } from '#lib/eventkleur.js';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Alle tickets · {w.handelsnaam}</title>
</svelte:head>

<h1>Alle tickets</h1>

<form class="zoekbalk zoekbalk-licht" method="GET" role="search">
	<label for="zoek" class="visueel-verborgen">Zoek een event of locatie</label>
	<input id="zoek" name="q" type="search" placeholder="Zoek event of plaats" value={data.zoekterm} />
	<button type="submit" class="knop">Zoeken</button>
</form>

{#if form?.melding}
	<p class="melding fout" role="alert">{form.melding}</p>
{/if}

{#if data.uitgelicht.length > 0}
	<section class="sectie">
		<h2>Uitgelicht</h2>
		<p class="zacht">Events met de meeste beschikbare tickets.</p>
		<ul class="kaartenraster">
			{#each data.uitgelicht as event (event.slug)}
				<li><EventKaart {event} /></li>
			{/each}
		</ul>
	</section>
{/if}

<section class="sectie">
	{#if data.zoekterm}
		<h2>Resultaten voor “{data.zoekterm}”</h2>
	{:else}
		<h2>Per event</h2>
	{/if}

	{#if data.events.length === 0}
		<p>
			{data.zoekterm ? 'Geen beschikbare tickets gevonden.' : 'Er zijn op dit moment geen tickets beschikbaar.'}
			<a href="/aanvragen">Vraag tickets aan</a> en we kijken wat we kunnen doen.
		</p>
	{:else}
		{#each data.events as event (event.slug)}
			<article class="eventgroep">
				<header class="eventgroep-kop">
					<span class="kleurstreep" style:background={eventVerloop(event.slug)} aria-hidden="true"></span>
					<div>
						<h3><a href="/event/{event.slug}">{event.naam}</a></h3>
						<p class="zacht">{formatDatum(event.datum)} · {event.locatie}</p>
					</div>
				</header>

				<ul class="ticketlijst">
					{#each event.tickets as ticket (ticket.id)}
						<li class="ticketregel">
							<span class="ticket-type">{ticket.type}</span>
							<span class="prijs">{formatEuro(ticket.verkoopprijs_cent)}</span>
							{#if data.idsInWinkelwagen.includes(ticket.id)}
								<a href="/winkelwagen" class="in-winkelwagen">✓ In winkelwagen</a>
							{:else}
								<form method="POST" action="?/toevoegen" use:enhance>
									<input type="hidden" name="ticket_id" value={ticket.id} />
									<button type="submit" class="knop knop-kopen">
										In winkelwagen<span class="visueel-verborgen">: {event.naam}, {ticket.type}</span>
									</button>
								</form>
							{/if}
						</li>
					{/each}
				</ul>
			</article>
		{/each}
	{/if}
</section>
