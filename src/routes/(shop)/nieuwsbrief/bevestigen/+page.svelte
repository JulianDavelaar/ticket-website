<script>
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Aanmelding bevestigen · {w.handelsnaam}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<article class="smalle-pagina">
	<h1>Aanmelding bevestigen</h1>

	{#if form?.resultaat === 'bevestigd' || form?.resultaat === 'al_bevestigd' || (!form && data.alActief)}
		<div class="melding goed" role="status">
			<strong>Je aanmelding is bevestigd.</strong> Je ontvangt vanaf nu onze berichten. Uitschrijven kan
			altijd via de link in elke mail.
		</div>
		<p><a href="/tickets">Bekijk de beschikbare tickets</a></p>
	{:else if form?.resultaat === 'verlopen'}
		<p class="melding fout" role="alert">
			Deze link is verlopen. <a href="/nieuwsbrief">Meld je opnieuw aan</a>, dan sturen we een nieuwe.
		</p>
	{:else if form?.resultaat === 'ongeldig' || !data.geldig}
		<p class="melding fout" role="alert">
			Deze link klopt niet (meer). Gebruik de link uit de laatste mail, of
			<a href="/nieuwsbrief">meld je opnieuw aan</a>.
		</p>
	{:else}
		<p>Klik op de knop om je aanmelding voor de nieuwsbrief te bevestigen.</p>
		<form method="POST">
			<input type="hidden" name="token" value={data.token} />
			<button type="submit" class="knop">Ja, bevestig mijn aanmelding</button>
		</form>
	{/if}
</article>
