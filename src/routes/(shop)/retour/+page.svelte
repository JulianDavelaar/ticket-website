<script>
	import Seo from '#lib/Seo.svelte';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';
</script>

<Seo
	titel="Herroeping en terugbetaling | {w.handelsnaam}"
	omschrijving="Wanneer krijg je je geld terug bij {w.handelsnaam}? Lees hoe herroeping en terugbetaling werken; terugbetalen gebeurt binnen {w.terugbetaaltermijn}."
/>

<article class="infopagina">
	<h1>Herroeping en terugbetaling</h1>

	<p class="placeholder-uitleg">
		[[CONCEPT – deze pagina bevat alleen de opbouw. Laat de definitieve tekst nakijken en verwijder
		dan dit blok]]
	</p>

	<h2>Herroepingsrecht</h2>
	<p>
		[[HERROEPINGSRECHT – laat nakijken of het wettelijke herroepingsrecht (bedenktijd) geldt voor
		tickets voor een evenement op een vaste datum, en neem hier de juiste tekst op]]
	</p>

	<h2>Wanneer betalen we terug?</h2>
	<ul>
		<li>Als een ticket niet geleverd kan worden: [[VOORWAARDEN EN BEDRAG]]</li>
		<li>Als een evenement wordt afgelast of verplaatst: [[VOORWAARDEN]]</li>
		<li>Als de organisator een ticket ongeldig verklaart: [[VOORWAARDEN]]</li>
		<li>[[ANDERE SITUATIES]]</li>
	</ul>

	<h2>Hoe gaat een terugbetaling?</h2>
	<p>
		Een terugbetaling gaat via Mollie naar de rekening of kaart waarmee je hebt betaald.
		We betalen terug binnen {w.terugbetaaltermijn}.
	</p>

	<h2>Een terugbetaling aanvragen</h2>
	<p>
		Mail naar <a href="mailto:{w.email}">{w.email}</a> en vermeld je
		ordernummer (dat staat in je bevestigingsmail). [[WAT JE NOG MEER MOET MEESTUREN]]
	</p>
</article>

<!--
	NOG IN TE VULLEN OP DEZE PAGINA (/retour) — laat de tekst nakijken:
	- [[HERROEPINGSRECHT]]: geldt het voor tickets voor een evenement op een vaste datum?
	- [[VOORWAARDEN EN BEDRAG]] als een ticket niet leverbaar is
	- [[VOORWAARDEN]] bij afgelasting/verplaatsing
	- [[VOORWAARDEN]] bij ongeldig verklaard ticket
	- [[ANDERE SITUATIES]]
	- In src/lib/bedrijfsgegevens.js: terugbetaaltermijn
	- [[WAT JE NOG MEER MOET MEESTUREN]]
	- [[CONCEPT]]-blok bovenaan weghalen
	Feitelijk (klopt met de code): terugbetalen gaat altijd volledig via Mollie naar de oorspronkelijke
	betaalmethode; deelbedragen kan de admin (nog) niet.
-->
