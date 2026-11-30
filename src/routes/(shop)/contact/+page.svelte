<script>
	import { BEDRIJFSGEGEVENS as w, postcodeEnPlaats } from '#lib/bedrijfsgegevens.js';
</script>

<svelte:head>
	<title>Contact · {w.handelsnaam}</title>
</svelte:head>

<article class="infopagina">
	<h1>Contact</h1>

	<p class="placeholder-uitleg">[[CONCEPT – verwijder dit blok als alle gegevens zijn ingevuld en nagekeken]]</p>

	<p>[[KORTE INLEIDING]]</p>

	<dl>
		<dt>Bedrijfsnaam</dt>
		<dd>{w.bedrijfsnaam}</dd>

		<dt>Adres</dt>
		<dd>{w.adres}<br />{postcodeEnPlaats}</dd>

		<dt>E-mail</dt>
		<dd><a href="mailto:{w.email}">{w.email}</a></dd>

		{#if w.telefoon}
			<dt>Telefoon</dt>
			<dd>{w.telefoon}</dd>
		{/if}

		<dt>KvK-nummer</dt>
		<dd>{w.kvkNummer}</dd>

		<dt>Btw-nummer</dt>
		<dd>{w.btwNummer}</dd>
	</dl>

	<p>Bereikbaar: {w.bereikbaarheid}</p>

	<p>Vragen over een bestelling? Vermeld altijd je ordernummer; dat staat in je bevestigingsmail.</p>
</article>

<!--
	NOG IN TE VULLEN OP DEZE PAGINA (/contact):
	- In src/lib/bedrijfsgegevens.js: plaats, telefoon (leeg laten = geen telefoonregel), bereikbaarheid
	  (bedrijfsnaam, adres, e-mail, KvK en btw komen daar ook vandaan)
	- [[KORTE INLEIDING]]
	- [[CONCEPT]]-blok bovenaan weghalen
-->
