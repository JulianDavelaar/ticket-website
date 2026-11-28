<script>
	import { WINKELGEGEVENS as w } from '#lib/winkelgegevens.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>Algemene voorwaarden · {w.winkelnaam}</title>
</svelte:head>

<article class="infopagina">
	<h1>Algemene voorwaarden</h1>

	<p class="placeholder-uitleg">
		[[CONCEPT – deze pagina bevat alleen de opbouw. Laat de definitieve tekst opstellen of nakijken
		en verwijder dan dit blok]]
	</p>

	<p>Versie: [[DATUM VAN DEZE VERSIE]]</p>

	<h2>1. Wie wij zijn</h2>
	<p>
		{w.winkelnaam} is een handelsnaam van {w.bedrijfsnaam}, {w.adres}, {w.postcodeEnPlaats},
		ingeschreven bij de Kamer van Koophandel onder nummer {w.kvkNummer}, btw-nummer {w.btwNummer}.
		Contact: <a href="mailto:{data.contactEmail}">{data.contactEmail}</a>.
	</p>
	<p>[[TOEPASSELIJKHEID: op welke overeenkomsten deze voorwaarden van toepassing zijn]]</p>

	<h2>2. Doorverkochte tickets</h2>
	<p>
		Alle tickets op deze site worden doorverkocht: wij zijn niet de organisator van de evenementen.
		[[TOELICHTING: hoe je aan de tickets komt en wat de koper daarvan mag verwachten]]
	</p>

	<h2>3. Prijzen en betaling</h2>
	<p>[[PRIJZEN: incl. btw ja/nee, eventuele kosten, verschil met de nominale waarde van het ticket]]</p>
	<p>Betalen gaat via onze betaalprovider Mollie. [[BETAALMETHODEN EN MOMENT VAN BETALING]]</p>

	<h2>4. Levering</h2>
	<p>
		Na je betaling sturen we de tickets handmatig per e-mail naar het e-mailadres dat je bij de
		bestelling hebt opgegeven, meestal binnen {w.levertijd}. Je krijgt direct na de betaling een
		bevestigingsmail, en een tweede mail met de tickets.
	</p>
	<p>[[LEVERING: vorm van de tickets (pdf, overdracht via app, …), uiterste levertermijn]]</p>

	<h2>5. Als een ticket niet leverbaar blijkt</h2>
	<p>[[WAT ER GEBEURT als een ticket niet geleverd kan worden: terugbetaling, termijn, eventuele vervanging]]</p>

	<h2>6. Ongeldig verklaarde tickets</h2>
	<p>
		De organisator van een evenement kan doorverkochte tickets ongeldig verklaren.
		[[GEVOLGEN: wat de koper in dat geval van ons kan verwachten, en wat niet]]
	</p>

	<h2>7. Herroeping en terugbetaling</h2>
	<p>Zie <a href="/retour">Herroeping en terugbetaling</a>.</p>

	<h2>8. Aansprakelijkheid</h2>
	<p>[[AANSPRAKELIJKHEID]]</p>

	<h2>9. Klachten</h2>
	<p>[[KLACHTENREGELING: hoe en binnen welke termijn, reactietermijn, geschillenregeling]]</p>

	<h2>10. Toepasselijk recht</h2>
	<p>[[TOEPASSELIJK RECHT EN BEVOEGDE RECHTER]]</p>
</article>

<!--
	NOG IN TE VULLEN OP DEZE PAGINA (/voorwaarden) — laat de tekst nakijken:
	- In src/lib/winkelgegevens.js: [[BEDRIJFSNAAM]], [[ADRES]], [[POSTCODE EN PLAATS]],
	  [[KVK-NUMMER]], [[BTW-NUMMER]], [[LEVERTIJD]]
	- [[DATUM VAN DEZE VERSIE]]
	- [[TOEPASSELIJKHEID]]
	- [[TOELICHTING]] bij doorverkochte tickets
	- [[PRIJZEN]] (incl./excl. btw, kosten, verhouding tot nominale waarde)
	- [[BETAALMETHODEN EN MOMENT VAN BETALING]]
	- [[LEVERING]] (vorm van de tickets, uiterste termijn)
	- [[WAT ER GEBEURT]] als een ticket niet leverbaar is
	- [[GEVOLGEN]] als de organisator een ticket ongeldig verklaart
	- [[AANSPRAKELIJKHEID]]
	- [[KLACHTENREGELING]]
	- [[TOEPASSELIJK RECHT EN BEVOEGDE RECHTER]]
	- Laten nakijken: of doorverkoop (en eventueel boven de nominale waarde) is toegestaan
	  voor de evenementen die je verkoopt, en of Mollie doorverkoop van tickets accepteert.
	- [[CONCEPT]]-blok bovenaan weghalen
-->
