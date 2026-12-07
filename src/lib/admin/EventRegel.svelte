<!-- Eén event in de lijst op /admin/events: de hele kaart is een link naar het event. -->
<script>
	import { formatDatum } from '#lib/format.js';

	/** @type {{ event: { id: string, naam: string, datum: string, locatie: string, plaatsOntbreekt?: boolean, verborgen: boolean, voorbij: boolean, aantallen: Record<string, number> } }} */
	let { event } = $props();
</script>

<li>
	<a class="eventregel" class:gedimd={event.verborgen || event.voorbij} href="/admin/events/{event.id}">
		<span class="eventregel-naam">
			{event.naam}
			{#if event.verborgen}<span class="status status-verborgen">verborgen</span>{/if}
		</span>
		<span class="zacht klein">{formatDatum(event.datum)} · {event.locatie}</span>
		{#if event.plaatsOntbreekt}<span class="plaats-ontbreekt klein">Plaats ontbreekt: open het event en kies de plaats</span>{/if}
		<span class="eventregel-tellers klein">
			<span class="status status-beschikbaar">{event.aantallen.beschikbaar} beschikbaar</span>
			{#if event.aantallen.gereserveerd}
				<span class="status status-gereserveerd">{event.aantallen.gereserveerd} gereserveerd</span>
			{/if}
			<span class="status status-verkocht">{event.aantallen.verkocht} verkocht</span>
			{#if event.aantallen.vervallen}
				<span class="status status-vervallen">{event.aantallen.vervallen} vervallen</span>
			{/if}
		</span>
	</a>
</li>
