<!--
	Diagonale strepen als sfeeraccent, vanuit één hoek de pagina in.
	Alleen decoratie: aria-hidden, en nooit achter lopende tekst of formulieren.
	Kleuren uit src/thema.css; de vormen uit src/lib/strepen.js.

	Gebruik: zet hem in een element met position: relative en overflow: hidden.
	  <Strepen hoek="rechtsboven" class="strepen-groot" />
	Grootte en plek regel je met een klasse in app.css (.strepen-groot, .strepen-klein).
-->
<script>
	import { STREPEN, streepPunten } from '#lib/strepen.js';

	/** @type {{ hoek?: 'linksboven' | 'rechtsboven' | 'linksonder' | 'rechtsonder', class?: string, animatie?: boolean }} */
	let { hoek = 'rechtsboven', class: klasse = '', animatie = true } = $props();

	const spiegel = {
		linksboven: '',
		rechtsboven: 'translate(100 0) scale(-1 1)',
		linksonder: 'translate(0 100) scale(1 -1)',
		rechtsonder: 'translate(100 100) scale(-1 -1)'
	};

	const strepen = STREPEN.map((s) => ({ ...s, punten: streepPunten(s) }));
</script>

<svg
	class="strepen strepen-{hoek} {klasse}"
	class:strepen-animatie={animatie}
	viewBox="0 0 100 100"
	aria-hidden="true"
	focusable="false"
>
	<g transform={spiegel[hoek]}>
		{#each strepen as streep, i (i)}
			<polygon
				points={streep.punten}
				class="streep streep-{streep.kleur}"
				class:streep-extra={streep.extra}
				fill-opacity={streep.dekking}
				style:--i={i}
			/>
		{/each}
	</g>
</svg>
