<script>
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Uitschrijven · {w.handelsnaam}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<article class="smalle-pagina">
	<h1>Uitschrijven</h1>

	{#if form?.resultaat === 'uitgeschreven' || form?.resultaat === 'al_uitgeschreven' || (!form && data.alUitgeschreven)}
		<div class="melding goed" role="status">
			<strong>Je bent uitgeschreven.</strong> Je ontvangt geen berichten meer van ons, per e-mail en per
			WhatsApp/sms.
		</div>
		<p>Toch weer berichten? <a href="/nieuwsbrief">Meld je opnieuw aan</a>.</p>
	{:else if form?.resultaat === 'ongeldig' || !data.geldig}
		<p class="melding fout" role="alert">
			Deze link klopt niet. Gebruik de uitschrijflink uit een van onze mails, of mail ons via de
			<a href="/contact">contactpagina</a>.
		</p>
	{:else}
		<p>Wil je geen berichten meer van ons ontvangen, per e-mail en per WhatsApp/sms?</p>
		<form method="POST">
			<input type="hidden" name="token" value={data.token} />
			<button type="submit" class="knop knop-rustig">Ja, schrijf me uit</button>
		</form>
	{/if}
</article>
