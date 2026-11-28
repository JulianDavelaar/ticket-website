<!--
	De disclaimer over doorverkochte tickets. Staat in de footer én op elke eventpagina,
	zodat bezoekers (en Mollie bij de beoordeling van de site) hem altijd zien.
	Tekst aanpassen? Dan verandert hij overal.
-->
<script>
	let { opvallend = false } = $props();
</script>

<p class={opvallend ? 'disclaimer melding waarschuwing' : 'disclaimer'}>
	<strong>Let op:</strong> alle tickets op deze site worden doorverkocht. De organisator van een
	evenement kan doorverkochte tickets ongeldig verklaren.
	<a href="/voorwaarden">Lees de voorwaarden</a>.
</p>
