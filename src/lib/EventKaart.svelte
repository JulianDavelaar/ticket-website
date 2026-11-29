<!--
	Kaart voor één event: groot datumblok op een eigen kleurverloop, naam,
	locatie, "vanaf"-prijs en aantal beschikbaar. De hele kaart is een link.
-->
<script>
	import { formatEuro, formatDatum } from '#lib/format.js';
	import { eventVerloop, datumBlok } from '#lib/eventkleur.js';

	/** @type {{ event: { naam: string, datum: string, locatie: string, slug: string, aantalBeschikbaar: number, vanafCent: number | null } }} */
	let { event } = $props();

	const blok = $derived(datumBlok(event.datum));
</script>

<a href="/event/{event.slug}" class="eventkaart">
	<div class="eventkaart-datum" style:background={eventVerloop(event.slug)} aria-hidden="true">
		<span class="weekdag">{blok.weekdag}</span>
		<span class="dag">{blok.dag}</span>
		<span class="maand">{blok.maand}</span>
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
			</p>
			<p class="eventkaart-aantal">{event.aantalBeschikbaar} beschikbaar</p>
		{:else}
			<p class="eventkaart-uitverkocht">Uitverkocht</p>
		{/if}
	</div>
</a>
