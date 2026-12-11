<!--
	/faq – veelgestelde vragen. Alle antwoorden komen uit src/lib/bedrijfsgegevens.js,
	/voorwaarden en hoe de site werkt. Hier staat geen eigen beleid: verandert er iets
	in de voorwaarden, controleer dan ook deze pagina.
	Placeholders ([[…]]) uit bedrijfsgegevens.js verschijnen hier tot je ze invult.
-->
<script>
	import Seo from '#lib/Seo.svelte';
	import { BEDRIJFSGEGEVENS as w, ingevuld, whatsappLink } from '#lib/bedrijfsgegevens.js';
	import Strepen from '#lib/Strepen.svelte';

	const whatsapp = whatsappLink('Hoi, ik heb een vraag over ');
</script>

<Seo
	titel="Veelgestelde vragen over tickets kopen | {w.handelsnaam}"
	omschrijving="Hoe krijg ik mijn tickets, hoe betaal ik en wanneer krijg ik mijn geld terug? Lees de antwoorden op de meestgestelde vragen over bestellen bij {w.handelsnaam}."
/>

<div class="paginakop">
	<Strepen hoek="rechtsboven" class="strepen-klein" />
	<h1>Veelgestelde vragen</h1>
	<p class="inleiding">Over levering, betalen, terugbetalen en de geldigheid van je tickets.</p>
</div>

<div class="faq">
	<h2>Bestellen en levering</h2>

	<details>
		<summary>Hoe krijg ik mijn tickets?</summary>
		<p>
			Per e-mail. Na je betaling sturen we je tickets handmatig naar het e-mailadres dat je bij je bestelling
			hebt opgegeven, meestal binnen {w.levertijd}. Je krijgt eerst een bevestiging van je betaling en daarna een
			tweede mail met je tickets.
		</p>
	</details>

	<details>
		<summary>Is de bevestigingsmail mijn ticket?</summary>
		<p>
			Nee. De eerste mail bevestigt alleen dat we je betaling hebben ontvangen; het is geen toegangsbewijs. Je
			tickets komen in een tweede mail.
		</p>
	</details>

	<details>
		<summary>Hoe lang blijven tickets in mijn winkelwagen?</summary>
		<p>
			Je winkelwagen blijft 30 minuten bewaard na je laatste wijziging. Zodra je op Afrekenen klikt, houden we je
			tickets 20 minuten voor je vast terwijl je betaalt.
		</p>
	</details>

	<details>
		<summary>Mijn event staat er niet tussen. Kunnen jullie tickets regelen?</summary>
		<p>
			Misschien wel. Laat het ons weten via <a href="/aanvragen">Tickets aanvragen</a>; dan kijken we wat we
			kunnen doen. Een aanvraag is vrijblijvend.
		</p>
	</details>

	<h2>Betalen en terugbetalen</h2>

	<details>
		<summary>Hoe kan ik betalen?</summary>
		<p>
			Met {w.betaalmethode} via onze betaalprovider Mollie. Na het klikken op Afrekenen ga je naar de beveiligde
			betaalpagina van Mollie en daarna weer terug naar onze site.
		</p>
	</details>

	<details>
		<summary>Komen er nog kosten bij?</summary>
		<p>Servicekosten: {w.servicekosten}. Je betaalt het totaalbedrag dat je in je winkelwagen ziet.</p>
	</details>

	<details>
		<summary>Wat als jullie mijn ticket niet kunnen leveren?</summary>
		<p>
			Dan krijg je je geld terug. We betalen terug binnen {w.terugbetaaltermijn}, via Mollie naar de rekening of
			kaart waarmee je hebt betaald. Zie <a href="/voorwaarden#niet-leverbaar">artikel 5 van de voorwaarden</a> en
			<a href="/retour">Herroeping en terugbetaling</a>.
		</p>
	</details>

	<h2 id="geldigheid">Geldigheid van tickets</h2>

	<details open>
		<summary>Kan een doorverkocht ticket ongeldig worden verklaard?</summary>
		<p>
			Ja, dat kan. Alle tickets op deze site worden doorverkocht: wij zijn niet de organisator van de evenementen.
			De organisator van een evenement kan doorverkochte tickets ongeldig verklaren. Dat vertellen we je graag
			vooraf, zodat je weet waar je aan toe bent.
		</p>
		<p>
			Wat dit voor jou betekent als het gebeurt, lees je in
			<a href="/voorwaarden#ongeldig">artikel 6 van de voorwaarden</a>.
		</p>
	</details>

	<h2>Contact</h2>

	<details>
		<summary>Hoe kan ik jullie bereiken?</summary>
		<p>
			Mail naar <a href="mailto:{w.email}">{w.email}</a>{#if whatsapp}
				of stuur een <a href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp-bericht</a>{/if}.
			Heb je al besteld? Vermeld dan je ordernummer (TM-…) uit je bevestigingsmail.
		</p>
		{#if ingevuld(w.bereikbaarheid)}<p>Bereikbaar: {w.bereikbaarheid}</p>{/if}
		<p>Alle gegevens staan op de <a href="/contact">contactpagina</a>.</p>
	</details>
</div>

<!--
	NOG NAKIJKEN OP DEZE PAGINA (/faq):
	- terugbetaaltermijn en bereikbaarheid in src/lib/bedrijfsgegevens.js
	- artikel 5 en 6 van /voorwaarden: de antwoorden hierboven verwijzen ernaar
-->
