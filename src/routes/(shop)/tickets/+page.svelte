<script>
	import Seo from '#lib/Seo.svelte';
	import EventKaart from '#lib/EventKaart.svelte';
	import EventBeeld from '#lib/EventBeeld.svelte';
	import Badges from '#lib/Badges.svelte';
	import TicketGroepen from '#lib/TicketGroepen.svelte';
	import { formatDatum } from '#lib/format.js';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data, form } = $props();
</script>

<Seo
	titel={data.zoekterm ? `Tickets voor “${data.zoekterm}” | ${w.handelsnaam}` : `Alle tickets voor uitverkochte events | ${w.handelsnaam}`}
	omschrijving="Bekijk alle beschikbare tickets voor uitverkochte festivals, concerten en shows. Zoek op event of plaats en bestel direct, veilig met {w.betaalmethode}."
	noindex={!!data.zoekterm}
/>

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
		<p class="zacht">
			{data.metTips ? 'Onze tips voor jou.' : 'Events met de meeste beschikbare tickets.'}
		</p>
		<ul class="kaartenraster carrousel">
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
				<a href="/event/{event.slug}" class="eventgroep-kop">
					<span class="eventgroep-beeld">
						<EventBeeld afbeelding={event.afbeelding} naam={event.naam} slug={event.slug} toonNaam={false} sizes="72px" />
					</span>
					<span class="eventgroep-tekst">
						<h3>{event.naam}</h3>
						<span class="zacht">{formatDatum(event.datum)} · {event.locatie}</span>
					</span>
					<Badges badges={event.badges} />
				</a>

				<TicketGroepen {event} dagen={event.dagen} kopNiveau={4} compact />
			</article>
		{/each}
	{/if}
</section>

<style>
	/* Mobiel: "Uitgelicht" als swipebare carrousel (CSS scroll-snap, geen JS).
	   Kaarten van 85% breed, zodat de volgende kaart net in beeld piept.
	   De lijst loopt door tot de schermrand (negatieve marge = containerpadding). */
	@media (max-width: 599px) {
		.carrousel {
			display: flex;
			gap: calc(var(--ruimte) * 0.75);
			margin-inline: calc(var(--ruimte) * -1);
			padding: 4px var(--ruimte) var(--ruimte); /* ruimte voor de kaartschaduw */
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			scroll-padding-inline: var(--ruimte);
			overscroll-behavior-x: contain;
			scrollbar-width: none;
		}

		.carrousel::-webkit-scrollbar {
			display: none;
		}

		.carrousel > li {
			flex: 0 0 85%;
			scroll-snap-align: start;
		}

		/* Lagere foto in de carrousel: 16:9 i.p.v. 4:3 */
		.carrousel :global(.eventkaart-beeld) {
			aspect-ratio: 16 / 9;
		}
	}
</style>
