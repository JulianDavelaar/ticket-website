<script>
	import { enhance } from '$app/forms';
	import { WHATSAPP_NUMMER } from '$app/env/public';
	import { formatEuro, formatDatum } from '#lib/format.js';
	import { WINKELGEGEVENS as w } from '#lib/winkelgegevens.js';

	// `form` bevat wat een action teruggeeft met fail(), bv. { email, melding }.
	let { data, form } = $props();

	// Voorkomt dubbel klikken op "Afrekenen" terwijl de betaling wordt aangemaakt.
	let bezig = $state(false);
</script>

<svelte:head>
	<title>Winkelwagen · {w.winkelnaam}</title>
</svelte:head>

<div class="smalle-pagina">
	<h1>Winkelwagen</h1>

	{#if form?.melding}
		<p class="melding fout" role="alert">{form.melding}</p>
	{/if}

	{#if data.tickets.length === 0}
		<p>Je winkelwagen is leeg.</p>
		<a href="/tickets" class="knop">Bekijk alle tickets</a>
	{:else}
		<p class="zacht">Je winkelwagen blijft 30 minuten bewaard na je laatste wijziging.</p>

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
						<button type="submit" class="knop knop-rustig knop-klein">
							Verwijderen<span class="visueel-verborgen">: {ticket.event.naam}, {ticket.type}</span>
						</button>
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
			class="formulier afrekenen-formulier"
			use:enhance={() => {
				bezig = true;
				return async ({ result, update }) => {
					// Bij een redirect gaan we naar Mollie; dan blijft de knop uitgeschakeld.
					if (result.type !== 'redirect') bezig = false;
					await update();
				};
			}}
		>
			<div class="veld">
				<label for="email">E-mailadres <span class="optioneel">(hier sturen we je tickets naartoe)</span></label>
				<input id="email" name="email" type="email" autocomplete="email" required value={form?.email ?? ''} />
			</div>
			<button type="submit" class="knop knop-kopen knop-breed" disabled={bezig}>
				{bezig ? 'Betaling wordt gestart…' : 'Afrekenen'}
			</button>
			<p class="klein zacht">
				Je tickets worden 20 minuten voor je vastgehouden terwijl je betaalt. Je betaalt met iDEAL via
				Mollie.
			</p>
		</form>

		{#if WHATSAPP_NUMMER}
			<!-- Op mobiel staat de zwevende WhatsApp-knop hier uit (zie layout); deze link vervangt hem. -->
			<p class="whatsapp-regel">
				Vraag over je bestelling?
				<a href="https://wa.me/{WHATSAPP_NUMMER}?text={encodeURIComponent('Hoi, ik heb een vraag over ')}"
					target="_blank" rel="noopener noreferrer">WhatsApp ons</a>
			</p>
		{/if}
	{/if}
</div>
