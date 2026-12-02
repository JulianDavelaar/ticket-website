<!--
	De disclaimer over doorverkochte tickets. Wettelijk moeten kopers dit weten,
	maar het hoeft niet te schreeuwen: klein en rustig.
	Staat op de eventpagina, in de footer (eigen korte zin), op de winkelwagen
	(vlak boven "Afrekenen") en onderaan de bevestigingsmail.
	De volledige uitleg staat in /voorwaarden (artikel 6) en /faq.
-->
<script>
	/** @type {{ class?: string }} */
	let { class: klasse = '' } = $props();
</script>

<p class="disclaimer {klasse}">
	Goed om te weten: alle tickets op deze site worden doorverkocht. De organisator van een evenement kan
	doorverkochte tickets ongeldig verklaren. <a href="/faq#geldigheid">Wat betekent dat?</a>
</p>
