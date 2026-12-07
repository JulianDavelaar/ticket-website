<script>
	import EventRegel from '#lib/admin/EventRegel.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Events · Admin</title>
</svelte:head>

{#if data.verwijderd}
	<p class="admin-melding refund-ok" role="status">Het event is verwijderd.</p>
{/if}

<div class="kop-met-knop">
	<h1>Events <span class="teller">{data.komend.length}</span></h1>
	<a class="knop" href="/admin/events/nieuw">+ Nieuw event met AI</a>
</div>

{#if data.komend.length === 0}
	<p class="leeg">Geen komende events. Maak er een aan met "Nieuw event".</p>
{:else}
	<ul class="eventlijst">
		{#each data.komend as event (event.id)}
			<EventRegel {event} />
		{/each}
	</ul>
{/if}

{#if data.verborgen.length > 0}
	<details class="inklapbaar">
		<summary>Verborgen <span class="teller">{data.verborgen.length}</span></summary>
		<p class="zacht klein">Niet zichtbaar in de winkel. Open een event om het weer te tonen.</p>
		<ul class="eventlijst">
			{#each data.verborgen as event (event.id)}
				<EventRegel {event} />
			{/each}
		</ul>
	</details>
{/if}

{#if data.voorbij.length > 0}
	<details class="inklapbaar">
		<summary>Voorbij <span class="teller">{data.voorbij.length}</span></summary>
		<ul class="eventlijst">
			{#each data.voorbij as event (event.id)}
				<EventRegel {event} />
			{/each}
		</ul>
	</details>
{/if}
