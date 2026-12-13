<!--
	Afbeelding van een event (of tickettype), uit src/lib/afbeeldingen.js:
	  1. de gekozen foto (afbeelding),
	  2. anders de reserve (bv. de eventfoto bij een tickettype zonder eigen foto),
	  3. anders de vaste reserve-afbeelding (PLEKKEN.eventZonderFoto / tickettypeZonderFoto),
	  4. anders een kleurverloop met de eventnaam.
	Standaard decoratief (alt=""), want de naam staat er als tekst naast. Met
	beschrijf=true krijgt de foto de alt-tekst uit afbeeldingen.js (eventkaarten). Met
	alt="…" een eigen alt-tekst (bv. de grote foto op de eventpagina, voor Google).
	Vult het omringende element; geef dat een hoogte of aspect-ratio.
-->
<script>
	import { bibliotheekFoto, imgBron, PLEKKEN } from '#lib/afbeeldingen.js';
	import { eventVerloop } from '#lib/eventkleur.js';

	/**
	 * @type {{
	 *   afbeelding?: string | null, reserve?: string | null, soort?: 'event' | 'tickettype',
	 *   naam: string, slug: string,
	 *   sizes?: string, voorrang?: boolean, toonNaam?: boolean, beschrijf?: boolean, alt?: string | null, class?: string
	 * }}
	 * voorrang: true voor de grote foto bovenaan de pagina (niet lui laden)
	 */
	let {
		afbeelding = null,
		reserve = null,
		soort = 'event',
		naam,
		slug,
		sizes = '(min-width: 960px) 360px, (min-width: 600px) 50vw, 100vw',
		voorrang = false,
		toonNaam = true,
		beschrijf = false,
		alt = null,
		class: klasse = ''
	} = $props();

	const foto = $derived(
		bibliotheekFoto(afbeelding) ??
			bibliotheekFoto(reserve) ??
			(soort === 'tickettype' ? PLEKKEN.tickettypeZonderFoto : null) ??
			PLEKKEN.eventZonderFoto
	);
	const bron = $derived(foto ? imgBron(foto) : null);
</script>

{#if bron}
	<img
		class="eventbeeld {klasse}"
		src={bron.src}
		srcset={bron.srcset}
		sizes={bron.srcset ? sizes : undefined}
		width={bron.width}
		height={bron.height}
		alt={alt ?? (beschrijf ? (foto?.alt ?? '') : '')}
		loading={voorrang ? 'eager' : 'lazy'}
		fetchpriority={voorrang ? 'high' : undefined}
		decoding="async"
	/>
{:else}
	<div class="eventbeeld eventbeeld-verloop {klasse}" style:background={eventVerloop(slug)} aria-hidden="true">
		{#if toonNaam}<span>{naam}</span>{/if}
	</div>
{/if}
