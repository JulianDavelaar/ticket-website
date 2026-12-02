<!--
	Afbeelding van een event (of tickettype): een stockfoto uit src/lib/stockfotos.js,
	of, zonder foto, een kleurverloop met de eventnaam erop.
	Altijd decoratief (alt=""): de naam staat er als tekst naast.
	Vult het omringende element; geef dat een hoogte of aspect-ratio.
-->
<script>
	import { stockfoto, fotoGroot, fotoSrcset } from '#lib/stockfotos.js';
	import { eventVerloop } from '#lib/eventkleur.js';

	/**
	 * @type {{
	 *   afbeelding?: string | null, reserve?: string | null,
	 *   naam: string, slug: string,
	 *   sizes?: string, voorrang?: boolean, toonNaam?: boolean, class?: string
	 * }}
	 * reserve: tweede keuze (bv. de eventfoto als een tickettype geen eigen foto heeft)
	 * voorrang: true voor de grote foto bovenaan de pagina (niet lui laden)
	 */
	let {
		afbeelding = null,
		reserve = null,
		naam,
		slug,
		sizes = '(min-width: 960px) 360px, (min-width: 600px) 50vw, 100vw',
		voorrang = false,
		toonNaam = true,
		class: klasse = ''
	} = $props();

	const foto = $derived(stockfoto(afbeelding) ?? stockfoto(reserve));
</script>

{#if foto}
	<img
		class="eventbeeld {klasse}"
		src={fotoGroot(foto)}
		srcset={fotoSrcset(foto)}
		{sizes}
		width={foto.breedte}
		height={foto.hoogte}
		alt=""
		loading={voorrang ? 'eager' : 'lazy'}
		fetchpriority={voorrang ? 'high' : undefined}
		decoding="async"
	/>
{:else}
	<div class="eventbeeld eventbeeld-verloop {klasse}" style:background={eventVerloop(slug)} aria-hidden="true">
		{#if toonNaam}<span>{naam}</span>{/if}
	</div>
{/if}
