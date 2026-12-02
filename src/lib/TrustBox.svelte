<!--
	Sectie "Wat klanten zeggen" met de officiële Trustpilot TrustBox.
	Verschijnt alleen als toonReviewWidget aan staat én business unit id en template id
	zijn ingevuld (src/lib/bedrijfsgegevens.js). Anders: helemaal niets, geen lege sectie.
	Het script van Trustpilot laadt pas als de widget op de pagina staat.
	Werkwijze volgens Trustpilot ("Add a TrustBox widget to a single-page application"):
	script laden en daarna window.Trustpilot.loadFromElement(element, true).
	Geen eigen reviews: alles wat je ziet komt rechtstreeks van Trustpilot.
-->
<script>
	import { onMount } from 'svelte';
	import { BEDRIJFSGEGEVENS as w, ingevuld, trustpilotWidgetAan } from '#lib/bedrijfsgegevens.js';

	const SCRIPT = 'https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js';
	const aan = trustpilotWidgetAan();
	const profiel = ingevuld(w.trustpilotProfielUrl) ? w.trustpilotProfielUrl : 'https://nl.trustpilot.com';

	/** @type {HTMLDivElement | undefined} */
	let widget = $state();

	onMount(() => {
		if (!aan || !widget) return;
		const laad = () => window.Trustpilot?.loadFromElement(widget, true);
		if (window.Trustpilot) {
			laad();
			return;
		}
		let script = /** @type {HTMLScriptElement | null} */ (document.querySelector(`script[src="${SCRIPT}"]`));
		if (!script) {
			script = document.createElement('script');
			script.src = SCRIPT;
			script.async = true;
			document.head.appendChild(script);
		}
		script.addEventListener('load', laad, { once: true });
	});
</script>

{#if aan}
	<section class="sectie reviews" aria-labelledby="reviews-kop">
		<h2 id="reviews-kop">Wat klanten zeggen</h2>
		<div
			bind:this={widget}
			class="trustpilot-widget"
			data-locale="nl-NL"
			data-template-id={w.trustpilotTemplateId}
			data-businessunit-id={w.trustpilotBusinessUnitId}
			data-style-height={w.trustpilotWidgetHoogte}
			data-style-width="100%"
			data-theme="light"
		>
			<!-- Zichtbaar zolang (of als) het script niet laadt -->
			<a href={profiel} target="_blank" rel="noopener noreferrer">Bekijk onze reviews op Trustpilot</a>
		</div>
	</section>
{/if}
