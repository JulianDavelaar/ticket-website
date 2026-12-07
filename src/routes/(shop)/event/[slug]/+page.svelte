<script>
	import { formatDatum, formatLocatie } from '#lib/format.js';
	import { datumBlok } from '#lib/eventkleur.js';
	import EventBeeld from '#lib/EventBeeld.svelte';
	import Badges from '#lib/Badges.svelte';
	import Beloftes from '#lib/Beloftes.svelte';
	import TicketGroepen from '#lib/TicketGroepen.svelte';
	import Disclaimer from '#lib/Disclaimer.svelte';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	// `form` bevat wat een action teruggeeft met fail(), bv. { melding: '...' }.
	let { data, form } = $props();

	const blok = $derived(datumBlok(data.event.datum));
	// Alinea's: een lege regel in de admin = nieuwe alinea.
	const alineas = $derived(
		(data.event.beschrijving ?? '')
			.split(/\n\s*\n/)
			.map((a) => a.trim())
			.filter(Boolean)
	);
</script>

<svelte:head>
	<title>{data.event.naam} · {w.handelsnaam}</title>
	<meta property="og:title" content="{data.event.naam} · {w.handelsnaam}" />
	{#if alineas[0]}<meta name="description" content={alineas[0].slice(0, 160)} />{/if}
</svelte:head>

<p class="terug"><a href="/tickets">← Alle tickets</a></p>

<header class="eventkop">
	<EventBeeld
		afbeelding={data.event.afbeelding}
		naam={data.event.naam}
		slug={data.event.slug}
		toonNaam={false}
		sizes="(min-width: 1120px) 1120px, 100vw"
		voorrang
	/>
	<div class="eventkop-tekst">
		<div class="eventkop-datum" aria-hidden="true">
			<span class="weekdag">{blok.weekdag}</span>
			<span class="dag">{blok.dag}</span>
			<span class="maand">{blok.maand}</span>
		</div>
		<div>
			<Badges badges={data.badges} />
			<h1>{data.event.naam}</h1>
			<p>{formatDatum(data.event.datum)} · {formatLocatie(data.event)}</p>
		</div>
	</div>
</header>

<div class="eventpagina">
	<div class="eventpagina-hoofd">
		{#if alineas.length > 0 || data.event.website}
			<section class="eventbeschrijving">
				{#each alineas as alinea, i (i)}
					<p>{alinea}</p>
				{/each}
				{#if data.event.website}
					<p>
						<a href={data.event.website} target="_blank" rel="noopener noreferrer"
							>Meer info op de officiële site<span class="visueel-verborgen"> (opent in een nieuw venster)</span> ↗</a
						>
					</p>
				{/if}
			</section>
		{/if}

		<section aria-labelledby="tickets-kop">
			<h2 id="tickets-kop">Tickets</h2>

			{#if form?.melding}
				<p class="melding fout" role="alert">{form.melding}</p>
			{/if}

			{#if data.voorbij}
				<p class="zacht">Dit event is al geweest.</p>
			{:else if data.dagen.length === 0}
				<div class="leeg-blok">
					<p>Er zijn voor dit event op dit moment geen tickets beschikbaar.</p>
					<a href="/aanvragen" class="knop knop-rustig">Laat weten dat je tickets zoekt</a>
				</div>
			{:else}
				<TicketGroepen event={data.event} dagen={data.dagen} />
			{/if}
		</section>
	</div>

	<aside class="eventpagina-zijkant">
		<Beloftes />
	</aside>
</div>

<!-- Klein en rustig, maar altijd op de pagina vóór je koopt. -->
<Disclaimer class="disclaimer-onderaan" />
