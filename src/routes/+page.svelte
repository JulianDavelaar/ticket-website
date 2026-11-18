<script>
	import { formatEuro, formatDatum } from '#lib/format.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>Ticketdoorverkoop</title>
</svelte:head>

<h1>Komende events</h1>

{#if data.events.length === 0}
	<p>Er staan op dit moment geen events op de site.</p>
{:else}
	<ul class="kaarten">
		{#each data.events as event (event.slug)}
			<li class="kaart">
				<a href="/event/{event.slug}" class="kaart-link">
					<h2>{event.naam}</h2>
					<p class="details">{formatDatum(event.datum)} · {event.locatie}</p>
					{#if event.vanafCent !== null}
						<p class="prijs">
							vanaf {formatEuro(event.vanafCent)}
							<span class="aantal">({event.aantalBeschikbaar} beschikbaar)</span>
						</p>
					{:else}
						<p class="uitverkocht">Uitverkocht</p>
					{/if}
				</a>
			</li>
		{/each}
	</ul>
{/if}
