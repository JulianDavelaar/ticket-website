<!-- "Zo werkt het" in genummerde stappen. Zonder stappen: hoe je bij ons een ticket koopt. -->
<script>
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	const KOPEN = [
		['Kies je ticket', 'Kies het soort ticket en het aantal.'],
		['Betaal veilig', `Met ${w.betaalmethode}, via Mollie.`],
		['Ticket in je mail', `Je ontvangt je tickets ${w.levertijd}.`]
	];

	/** @type {{ stappen?: string[][] }} */
	let { stappen = KOPEN } = $props();
</script>

<ol class="vp-stappen">
	{#each stappen as [titel, tekst] (titel)}
		<li><strong>{titel}</strong><span>{tekst}</span></li>
	{/each}
</ol>
