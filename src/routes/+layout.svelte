<script>
	// Root-layout: alleen wat winkel én admin allebei nodig hebben.
	// De winkel heeft zijn eigen layout in (shop)/, de admin in admin/.
	import '../thema.css'; // kleuren, lettertype en maten van de winkel
	import '../app.css'; // opmaak van de winkel (gebruikt alleen de variabelen uit thema.css)

	let { children } = $props();
</script>

<svelte:head>
	<!-- Gemaakt door scripts/maak-afbeeldingen.mjs uit static/logo.svg -->
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<meta name="theme-color" content="#1b2a6b" />
</svelte:head>

{@render children()}
