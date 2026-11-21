<script>
	// Root-layout: alleen wat winkel én admin allebei nodig hebben.
	// De winkel heeft zijn eigen layout in (shop)/, de admin in admin/.
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
