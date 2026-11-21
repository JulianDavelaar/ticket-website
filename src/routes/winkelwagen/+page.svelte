<script>
	import { enhance } from '$app/forms';
	import { formatEuro, formatDatum } from '#lib/format.js';

	// `form` bevat wat een action teruggeeft met fail(), bv. { email, melding }.
	let { data, form } = $props();

	// Voorkomt dubbel klikken op "Afrekenen" terwijl de betaling wordt aangemaakt.
	let bezig = $state(false);
</script>

<svelte:head>
	<title>Winkelwagen · Ticketdoorverkoop</title>
</svelte:head>

<h1>Winkelwagen</h1>

{#if form?.melding}
	<p class="melding fout" role="alert">{form.melding}</p>
{/if}

{#if data.tickets.length === 0}
	<p>Je winkelwagen is leeg. <a href="/">Bekijk de events</a>.</p>
{:else}
	<p class="hint">Je winkelwagen blijft 30 minuten bewaard na je laatste wijziging.</p>

	<ul class="ticketlijst">
		{#each data.tickets as ticket (ticket.id)}
			<li class="ticketregel">
				<span class="ticket-type">
					<a href="/event/{ticket.event.slug}">{ticket.event.naam}</a>
					<small>{formatDatum(ticket.event.datum)} · {ticket.event.locatie}</small>
					<small>{ticket.type}</small>
				</span>
				<span class="prijs">{formatEuro(ticket.verkoopprijs_cent)}</span>

				<form method="POST" action="?/verwijderen" use:enhance>
					<input type="hidden" name="ticket_id" value={ticket.id} />
					<button type="submit" class="secundair">Verwijderen</button>
				</form>
			</li>
		{/each}
	</ul>

	<div class="totaal">
		<span>Totaal</span>
		<span class="prijs">{formatEuro(data.totaalCent)}</span>
	</div>

	<form
		method="POST"
		action="?/afrekenen"
		class="afrekenen-formulier"
		use:enhance={() => {
			bezig = true;
			return async ({ result, update }) => {
				// Bij een redirect gaan we naar Mollie; dan blijft de knop uitgeschakeld.
				if (result.type !== 'redirect') bezig = false;
				await update();
			};
		}}
	>
		<label for="email">E-mailadres (hier sturen we je tickets naartoe)</label>
		<input
			id="email"
			name="email"
			type="email"
			autocomplete="email"
			required
			value={form?.email ?? ''}
		/>
		<button type="submit" class="afrekenen" disabled={bezig}>
			{bezig ? 'Betaling wordt gestart…' : 'Afrekenen'}
		</button>
		<p class="hint">Je tickets worden 20 minuten voor je vastgehouden terwijl je betaalt.</p>
	</form>
{/if}
