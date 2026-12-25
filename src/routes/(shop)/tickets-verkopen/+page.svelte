<script>
	import Seo from '#lib/Seo.svelte';
	import Stappen from '#lib/Stappen.svelte';
	import VerkoopFormulier from '#lib/VerkoopFormulier.svelte';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data, form } = $props();
</script>

<Seo
	titel="Tickets verkopen? Bied ze aan bij {w.handelsnaam}"
	omschrijving="Kun je niet meer naar een festival, concert of show? Bied je tickets vrijblijvend aan bij {w.handelsnaam}. Wij kopen ze in en nemen snel contact met je op."
/>

<div class="smalle-pagina" id="verkopen">
	<h1>Tickets verkopen</h1>
	<p class="inleiding">
		Kun je toch niet naar je festival, concert of show? {w.handelsnaam} koopt tickets in, ook voor uitverkochte
		events. Vertel ons welke tickets je hebt, dan doen we je vrijblijvend een voorstel.
	</p>

	<div class="kaart"><VerkoopFormulier {...data} resultaat={form?.verkopen} /></div>

	<section class="sectie">
		<h2>Zo verkoop je je tickets aan ons</h2>
		<Stappen
			stappen={[
				['Vertel wat je hebt', 'Vul het event, de datum en het aantal tickets in.'],
				['Krijg een voorstel', 'We bekijken je tickets en nemen contact met je op.'],
				['Beslis zelf', 'Je zit nergens aan vast tot we samen een prijs afspreken.']
			]}
		/>
	</section>
</div>
