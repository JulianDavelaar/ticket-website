<!--
	Nieuwsbriefpopup. Verschijnt na 8 seconden OF na 50% scrollen (wat eerst komt),
	nooit direct bij openen, en maximaal één keer per 30 dagen per bezoeker
	(zie src/lib/nieuwsbriefPopup.js). Niet op /winkelwagen, /bedankt en
	/nieuwsbrief/…, en niet terwijl iemand een formulier invult.

	Toegankelijk: een native <dialog> met showModal(). De rest van de pagina is dan
	"inert" (niet te bereiken met Tab of klikken), dus de focus blijft in de popup.
	Sluiten met de sluitknop, Escape of een klik naast de popup. Daarna gaat de focus
	terug naar waar hij was.
	Desktop: venster in het midden. Mobiel: paneel onderaan, maximaal half scherm.
-->
<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import NieuwsbriefFormulier from '#lib/NieuwsbriefFormulier.svelte';
	import { popupMagVerschijnen, popupGesloten } from '#lib/nieuwsbriefPopup.js';

	const NA_SECONDEN = 8;
	const NA_SCROLLEN = 0.5; // deel van de pagina
	const NIET_OP = ['/winkelwagen', '/bedankt', '/nieuwsbrief', '/admin'];

	/** @type {HTMLDialogElement | undefined} */
	let dialoog = $state();
	let getoond = false; // hooguit één keer per paginabezoek
	let aangemeld = $state(false);
	/** @type {Element | null} */
	let vorigeFocus = null;

	const verboden = (pad) => NIET_OP.some((p) => pad === p || pad.startsWith(p + '/'));

	function toon() {
		if (getoond || !dialoog || verboden(page.url.pathname) || !popupMagVerschijnen()) return;
		// Niet storen bij het invullen; bij verder scrollen proberen we het opnieuw
		if (document.activeElement?.matches('input, select, textarea')) return;
		// Niet over een andere modal heen (bv. een open <dialog> elders)
		if (document.querySelector('dialog[open]')) return;
		getoond = true;
		vorigeFocus = document.activeElement;
		dialoog.showModal();
	}

	// Onthouden + focus terugzetten. Wordt bij elke manier van sluiten aangeroepen
	// (knop, klik ernaast, Escape via "cancel", en voor de zekerheid ook bij "close");
	// twee keer aanroepen kan geen kwaad.
	let afgehandeld = false;
	function bijSluiten() {
		if (afgehandeld) return;
		afgehandeld = true;
		if (!aangemeld) popupGesloten();
		if (vorigeFocus instanceof HTMLElement) vorigeFocus.focus();
	}

	function sluit() {
		bijSluiten();
		dialoog?.close();
	}

	function klikOpAchtergrond(event) {
		// Een klik op de <dialog> zelf (niet op de inhoud) is een klik op de achtergrond
		if (event.target === dialoog) sluit();
	}

	onMount(() => {
		if (verboden(page.url.pathname) || !popupMagVerschijnen()) return;

		const timer = setTimeout(toon, NA_SECONDEN * 1000);
		function bijScrollen() {
			const max = document.documentElement.scrollHeight - window.innerHeight;
			if (max > 0 && window.scrollY / max >= NA_SCROLLEN) toon();
		}
		window.addEventListener('scroll', bijScrollen, { passive: true });

		return () => {
			clearTimeout(timer);
			window.removeEventListener('scroll', bijScrollen);
		};
	});

	// Naar een pagina waar hij niet mag staan (bv. naar de winkelwagen)? Dan dicht.
	$effect(() => {
		if (verboden(page.url.pathname) && dialoog?.open) dialoog.close();
	});
</script>

<dialog
	bind:this={dialoog}
	class="nieuwsbriefpopup"
	aria-labelledby="popup-titel"
	aria-describedby="popup-tekst"
	aria-modal="true"
	oncancel={bijSluiten}
	onclose={bijSluiten}
	onclick={klikOpAchtergrond}
>
	<div class="popup-inhoud">
		<button type="button" class="popup-sluit" onclick={sluit} aria-label="Sluiten">
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
		</button>
		<h2 id="popup-titel">Blijf op de hoogte</h2>
		<p id="popup-tekst">
			Hoor als eerste over nieuwe events en aanbiedingen. Je kiest zelf hoe: per mail, per WhatsApp of allebei.
		</p>
		<NieuwsbriefFormulier onaangemeld={() => (aangemeld = true)} />
	</div>
</dialog>
