<!--
	SEO-tags voor één pagina, op één plek: titel, omschrijving, canonical-link,
	deelplaatje (WhatsApp, Facebook enz.) en eventueel "niet in Google".

	Gebruik op elke winkelpagina:
	  <Seo titel="…" omschrijving="…" />
	  <Seo titel="Winkelwagen" noindex />            (niet in Google)
	  <Seo titel="…" omschrijving="…" afbeelding="/fotos/…" type="article" />

	De canonical-link gebruikt altijd het vaste domein (siteUrl uit
	src/routes/(shop)/+layout.server.js) en nooit ?zoek=… of andere parameters,
	zodat Google één adres per pagina kent.
-->
<script>
	import { page } from '$app/state';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	/**
	 * @type {{ titel: string, omschrijving?: string, pad?: string, afbeelding?: string | null,
	 *   afbeeldingAlt?: string, noindex?: boolean, type?: 'website' | 'article' }}
	 */
	let { titel, omschrijving = '', pad, afbeelding = null, afbeeldingAlt = '', noindex = false, type = 'website' } = $props();

	const site = $derived(page.data.siteUrl || page.url.origin);
	const url = $derived(new URL(pad ?? page.url.pathname, site).href);
	const plaatje = $derived(afbeelding ? new URL(afbeelding, site).href : `${site}/og-image.png`);
</script>

<svelte:head>
	<title>{titel}</title>
	{#if omschrijving}
		<meta name="description" content={omschrijving} />
		<meta property="og:description" content={omschrijving} />
		<meta name="twitter:description" content={omschrijving} />
	{/if}
	{#if noindex}
		<meta name="robots" content="noindex, follow" />
	{:else}
		<link rel="canonical" href={url} />
	{/if}
	<meta property="og:title" content={titel} />
	<meta name="twitter:title" content={titel} />
	<meta property="og:type" content={type} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={plaatje} />
	{#if afbeelding}
		<meta property="og:image:alt" content={afbeeldingAlt || titel} />
	{:else}
		<meta property="og:image:width" content="1200" />
		<meta property="og:image:height" content="630" />
		<meta property="og:image:alt" content="{w.handelsnaam}: {w.heroTitel}" />
	{/if}
</svelte:head>
