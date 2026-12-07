<script>
	import EventFormulier from '#lib/admin/EventFormulier.svelte';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Nieuw event · Admin</title>
</svelte:head>

<p class="terug"><a href="/admin/events">← Alle events</a></p>

<h1>Nieuw event</h1>

{#if form?.melding}
	<p class="admin-melding fout" role="alert">{form.melding}</p>
{/if}

<EventFormulier
	actie="?"
	knoptekst="Event aanmaken"
	nieuw
	minDatum={data.minDatum}
	naamSuggesties={data.naamSuggesties}
	bestaandeLocaties={data.bestaandeLocaties}
	waarden={form?.waarden ?? { naam: '', datum: '', plaats: '', locatie: '', slug: '', beschrijving: '', website: '', afbeelding: '', zittend: false }}
	fouten={form?.fouten}
/>

<p class="zacht klein">Na het aanmaken kun je tickets toevoegen.</p>
