<script>
	import Seo from '#lib/Seo.svelte';
	import { BEDRIJFSGEGEVENS as w, postcodeEnPlaats } from '#lib/bedrijfsgegevens.js';
</script>

<Seo
	titel="Algemene voorwaarden | {w.handelsnaam}"
	omschrijving="De algemene voorwaarden van {w.handelsnaam}: bestellen, betalen, levering van je tickets per mail en terugbetalen."
/>

<article class="infopagina">
	<h1>Algemene voorwaarden</h1>

	<p class="placeholder-uitleg">
		[[CONCEPT – deze pagina bevat alleen de opbouw. Laat de definitieve tekst opstellen of nakijken
		en verwijder dan dit blok]]
	</p>

	<p>Versie: {w.versieVoorwaarden}</p>

	<h2>1. Wie wij zijn</h2>
	<p>
		{w.handelsnaam} is een handelsnaam van {w.bedrijfsnaam}, {w.adres}, {postcodeEnPlaats},
		ingeschreven bij de Kamer van Koophandel onder nummer {w.kvkNummer}, btw-nummer {w.btwNummer}.
		Contact: <a href="mailto:{w.email}">{w.email}</a>.
	</p>
	<p>[[TOEPASSELIJKHEID: op welke overeenkomsten deze voorwaarden van toepassing zijn]]</p>

	<h2>2. Doorverkochte tickets</h2>
	<p>
		Alle tickets op deze site worden doorverkocht: wij zijn niet de organisator van de evenementen.
		[[TOELICHTING: hoe je aan de tickets komt en wat de koper daarvan mag verwachten]]
	</p>

	<h2>3. Prijzen en betaling</h2>
	<p>Servicekosten: {w.servicekosten}.</p>
	<p>[[PRIJZEN: incl. btw ja/nee, verschil met de nominale waarde van het ticket]]</p>
	<p>
		Betalen gaat met {w.betaalmethode} via onze betaalprovider Mollie. [[MOMENT VAN BETALING]]
	</p>

	<h2>4. Levering</h2>
	<p>
		Na je betaling sturen we de tickets handmatig per e-mail naar het e-mailadres dat je bij de
		bestelling hebt opgegeven, meestal binnen {w.levertijd}. Je krijgt direct na de betaling een
		bevestigingsmail, en een tweede mail met de tickets.
	</p>
	<p>[[LEVERING: vorm van de tickets (pdf, overdracht via app, …), uiterste levertermijn]]</p>

	<h2 id="niet-leverbaar">5. Als een ticket niet leverbaar blijkt</h2>
	<p>
		Kunnen we een ticket niet leveren, dan betalen we je binnen {w.terugbetaaltermijn} terug.
		[[WAT ER VERDER GEBEURT als een ticket niet geleverd kan worden: eventuele vervanging]]
	</p>

	<h2 id="ongeldig">6. Ongeldig verklaarde tickets</h2>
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
	- In src/lib/bedrijfsgegevens.js: plaats, versieVoorwaarden, terugbetaaltermijn
	  (bedrijfsnaam, adres, KvK, btw, levertijd, betaalmethode en servicekosten komen daar ook vandaan)
	- [[TOEPASSELIJKHEID]]
	- [[TOELICHTING]] bij doorverkochte tickets
	- [[PRIJZEN]] (incl./excl. btw, verhouding tot nominale waarde)
	- [[MOMENT VAN BETALING]]
	- [[LEVERING]] (vorm van de tickets, uiterste termijn)
	- [[WAT ER VERDER GEBEURT]] als een ticket niet leverbaar is
	- [[GEVOLGEN]] als de organisator een ticket ongeldig verklaart
	- [[AANSPRAKELIJKHEID]]
	- [[KLACHTENREGELING]]
	- [[TOEPASSELIJK RECHT EN BEVOEGDE RECHTER]]
	- Laten nakijken: of doorverkoop (en eventueel boven de nominale waarde) is toegestaan
	  voor de evenementen die je verkoopt, en of Mollie doorverkoop van tickets accepteert.
	- [[CONCEPT]]-blok bovenaan weghalen
-->
