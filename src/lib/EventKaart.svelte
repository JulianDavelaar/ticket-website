<!--
	Kaart voor één event (homepage, /tickets "Uitgelicht").
	- Witte kaart, afgeronde hoeken, subtiele schaduw; de hele kaart is één link.
	- Bovenaan de eventfoto (4:3, bijgesneden) uit de admin, of een kleurverloop met de naam.
	- Linksboven een wit datumblokje (ZO / 12 / JUN), rechtsboven de oranje badge
	  "Nog X tickets", alleen als die klopt (≤ 3 beschikbaar, zie src/lib/server/events.js).
	- Daaronder: naam (max. 2 regels), locatie, "v.a. €X".
	- Met een muis: lichte lift + gloed, en een strook met de tickettypes en hun prijs.
	  Op touch is die strook er niet; alles wat je nodig hebt staat al op de kaart.
-->
<script>
	import { formatEuro, formatDatum } from '#lib/format.js';
	import { datumBlok } from '#lib/eventkleur.js';
	import EventBeeld from '#lib/EventBeeld.svelte';

	/**
	 * @type {{ event: { naam: string, datum: string, locatie: string, slug: string, afbeelding: string | null,
	 *   aantalBeschikbaar: number, vanafCent: number | null, soorten: { label: string, vanafCent: number }[],
	 *   badges: { nogMaar: number | null, veelGevraagd: boolean } } }}
	 */
	let { event } = $props();

	const blok = $derived(datumBlok(event.datum));
	const MAX_SOORTEN = 2; // meer past op een smalle kaart niet onder het datumblokje
</script>

<a href="/event/{event.slug}" class="eventkaart">
	<div class="eventkaart-beeld">
		<EventBeeld
			afbeelding={event.afbeelding}
			naam={event.naam}
			slug={event.slug}
			beschrijf
			sizes="(min-width: 1024px) 270px, (min-width: 600px) 50vw, 100vw"
		/>

		<!-- Datum: zichtbaar als blokje, voor schermlezers en zoekmachines als <time> -->
		<time class="eventkaart-datum" datetime={event.datum}>
			<span class="weekdag" aria-hidden="true">{blok.weekdag}</span>
			<span class="dag" aria-hidden="true">{blok.dag}</span>
			<span class="maand" aria-hidden="true">{blok.maand}</span>
			<span class="visueel-verborgen">{formatDatum(event.datum)}</span>
		</time>

		{#if event.badges.nogMaar}
			<span class="eventkaart-badge">Nog {event.badges.nogMaar} {event.badges.nogMaar === 1 ? 'ticket' : 'tickets'}</span>
		{/if}
	</div>

	<div class="eventkaart-info">
		<h3>{event.naam}</h3>
		<p class="eventkaart-locatie">{event.locatie}</p>
		{#if event.vanafCent !== null}
			<p class="eventkaart-prijs">
				<span aria-hidden="true">v.a.</span><span class="visueel-verborgen">vanaf</span>
				<strong>{formatEuro(event.vanafCent)}</strong>
			</p>
		{:else}
			<p class="eventkaart-uitverkocht">Uitverkocht</p>
		{/if}
	</div>

	{#if event.soorten.length > 0}
		<!-- Alleen bij hover/focus met een muis; aria-hidden omdat schermlezers dezelfde
		     informatie op de eventpagina krijgen (en de link zo kort blijft). -->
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
