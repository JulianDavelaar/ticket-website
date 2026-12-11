<script>
	import Seo from '#lib/Seo.svelte';
	import { onMount } from 'svelte';
	import NieuwsbriefFormulier from '#lib/NieuwsbriefFormulier.svelte';
	import { nieuwsbriefAangemeld } from '#lib/nieuwsbriefPopup.js';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data, form } = $props();

	// Aangemeld via deze pagina: de nieuwsbriefpopup hoeft op dit apparaat niet meer te komen.
	onMount(() => {
		if (data.aangemeld) nieuwsbriefAangemeld();
	});
</script>

<Seo
	titel="Nieuwsbrief: als eerste uitverkochte tickets | {w.handelsnaam}"
	omschrijving="Meld je aan voor de nieuwsbrief van {w.handelsnaam} en hoor als eerste wanneer er tickets voor uitverkochte festivals, concerten en shows binnenkomen."
/>

<article class="smalle-pagina">
	<h1>Nieuwsbrief</h1>

	{#if data.aangemeld}
		<div class="melding goed" role="status">
			<strong>Check je mail.</strong>
			We hebben je een mail gestuurd met een link om je aanmelding te bevestigen. Pas daarna ontvang
			je berichten. Niets ontvangen? Kijk ook in je spamfolder.
		</div>
	{:else}
		<p class="inleiding">
			Hoor als eerste wanneer er nieuwe tickets beschikbaar zijn. [[NIEUWSBRIEF: hoe vaak en waarover
			je berichten stuurt]]
		</p>

		<NieuwsbriefFormulier {form} />
	{/if}
</article>

<!--
	NOG IN TE VULLEN OP DEZE PAGINA (/nieuwsbrief):
	- [[NIEUWSBRIEF: hoe vaak en waarover je berichten stuurt]]
	- Laat de tekst bij de vinkjes nakijken (toestemming per kanaal).
-->
