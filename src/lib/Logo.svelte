<!--
	Het logo (de vos), inline zodat het de tekstkleur aanneemt (fill="currentColor").
	Bron: static/logo.svg. Nieuw logo? Vervang dat bestand en draai
	`node scripts/maak-afbeeldingen.mjs logo` voor favicon, deelplaatje en mail-logo.
	Decoratief: de naam staat altijd als tekst ernaast of in een aria-label.
-->
<script>
	import logoSvg from '../../static/logo.svg?raw';

	/** @type {{ class?: string }} */
	let { class: klasse = '' } = $props();

	// role/aria-label uit het bestand halen en aria-hidden toevoegen
	const svg = $derived(
		logoSvg
			.replace(/\s(role|aria-label)="[^"]*"/g, '')
			.replace('<svg', `<svg aria-hidden="true" focusable="false" class="logo-svg ${klasse}"`)
	);
</script>

{@html svg}
