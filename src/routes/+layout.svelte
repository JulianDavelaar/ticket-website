<script>
	// Root-layout: alleen wat winkel én admin allebei nodig hebben.
	// De winkel heeft zijn eigen layout in (shop)/, de admin in admin/.
	import '../thema.css'; // kleuren, lettertype en maten van de winkel
	import '../app.css'; // opmaak van de winkel (gebruikt alleen de variabelen uit thema.css)
	import favicon from '#lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
