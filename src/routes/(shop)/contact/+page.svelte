<script>
	import { WINKELGEGEVENS as w } from '#lib/winkelgegevens.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>Contact · {w.winkelnaam}</title>
</svelte:head>

<article class="infopagina">
	<h1>Contact</h1>

	<p class="placeholder-uitleg">[[CONCEPT – verwijder dit blok als alle gegevens zijn ingevuld en nagekeken]]</p>

	<p>[[KORTE INLEIDING, bv. hoe en wanneer je bereikbaar bent]]</p>

	<dl>
		<dt>Bedrijfsnaam</dt>
		<dd>{w.bedrijfsnaam}</dd>

		<dt>Adres</dt>
		<dd>{w.adres}<br />{w.postcodeEnPlaats}</dd>

		<dt>E-mail</dt>
		<dd><a href="mailto:{data.contactEmail}">{data.contactEmail}</a></dd>

		<dt>Telefoon</dt>
		<dd>{w.telefoon}</dd>

		<dt>KvK-nummer</dt>
		<dd>{w.kvkNummer}</dd>

		<dt>Btw-nummer</dt>
		<dd>{w.btwNummer}</dd>
	</dl>

	<p>[[BEREIKBAARHEID / REACTIETIJD OP E-MAIL]]</p>

	<p>Vragen over een bestelling? Vermeld altijd je ordernummer; dat staat in je bevestigingsmail.</p>
</article>

<!--
	NOG IN TE VULLEN OP DEZE PAGINA (/contact):
	- In src/lib/winkelgegevens.js: [[BEDRIJFSNAAM]], [[ADRES]], [[POSTCODE EN PLAATS]],
	  [[KVK-NUMMER]], [[BTW-NUMMER]], [[TELEFOONNUMMER]] (of de telefoonregel hier weghalen)
	- Het e-mailadres komt uit MAIL_ANTWOORD_NAAR in .env / Vercel
	- [[KORTE INLEIDING]]
	- [[BEREIKBAARHEID / REACTIETIJD OP E-MAIL]]
	- [[CONCEPT]]-blok bovenaan weghalen
-->
