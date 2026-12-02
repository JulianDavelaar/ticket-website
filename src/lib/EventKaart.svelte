<!--
	Kaart voor één event: foto met datumblok, naam, locatie, "vanaf"-prijs en badges.
	De hele kaart is een link. Op een computer met muis schuift bij hover (of focus)
	een strook omhoog met de tickettypes en hun vanaf-prijs. Op touch is die strook
	er niet: alles wat je nodig hebt staat al op de kaart, de rest op de eventpagina.
-->
<script>
	import { formatEuro, formatDatum } from '#lib/format.js';
	import { datumBlok } from '#lib/eventkleur.js';
	import EventBeeld from '#lib/EventBeeld.svelte';
	import Badges from '#lib/Badges.svelte';

	/**
	 * @type {{ event: { naam: string, datum: string, locatie: string, slug: string, afbeelding: string | null,
	 *   aantalBeschikbaar: number, vanafCent: number | null, soorten: { label: string, vanafCent: number }[],
	 *   badges: { nogMaar: number | null, veelGevraagd: boolean } } }}
	 */
	let { event } = $props();

	const blok = $derived(datumBlok(event.datum));
	const MAX_SOORTEN = 4;
</script>

<a href="/event/{event.slug}" class="eventkaart">
	<div class="eventkaart-beeld">
		<EventBeeld afbeelding={event.afbeelding} naam={event.naam} slug={event.slug} toonNaam={false} />
		<div class="eventkaart-datum" aria-hidden="true">
			<span class="weekdag">{blok.weekdag}</span>
			<span class="dag">{blok.dag}</span>
			<span class="maand">{blok.maand}</span>
		</div>
		<Badges badges={event.badges} />
	</div>

	<div class="eventkaart-info">
		<h3>{event.naam}</h3>
		<p class="zacht">
			<!-- Volledige datum voor schermlezers en wie het datumblok mist -->
			<span class="visueel-verborgen">{formatDatum(event.datum)}, </span>{event.locatie}
		</p>
		{#if event.vanafCent !== null}
			<p class="eventkaart-prijs">
				<span class="zacht">vanaf</span> <strong>{formatEuro(event.vanafCent)}</strong>
				<span class="eventkaart-aantal">{event.aantalBeschikbaar} beschikbaar</span>
			</p>
		{:else}
			<p class="eventkaart-uitverkocht">Uitverkocht</p>
		{/if}
	</div>

	{#if event.soorten.length > 0}
		<!-- Alleen zichtbaar bij hover/focus met een muis; aria-hidden omdat schermlezers
		     dezelfde informatie op de eventpagina krijgen (en de link zo kort blijft). -->
		<div class="eventkaart-soorten" aria-hidden="true">
			<ul>
				{#each event.soorten.slice(0, MAX_SOORTEN) as soort (soort.label)}
					<li><span>{soort.label}</span> <strong>{formatEuro(soort.vanafCent)}</strong></li>
				{/each}
			</ul>
			{#if event.soorten.length > MAX_SOORTEN}
				<p>+ {event.soorten.length - MAX_SOORTEN} meer</p>
			{/if}
			<span class="eventkaart-cta">Bekijk tickets →</span>
		</div>
	{/if}
</a>
