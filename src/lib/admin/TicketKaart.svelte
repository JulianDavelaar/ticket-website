<!--
	Eén ticket op /admin/events/[id].
	- beschikbaar: bewerken (uitklapbaar) en "Op vervallen zetten" (met bevestiging)
	- vervallen, door jezelf: "Terugzetten naar beschikbaar" (met bevestiging)
	- gereserveerd / verkocht: alleen bekijken
-->
<script>
	import { enhance } from '$app/forms';
	import { formatEuro } from '#lib/format.js';
	import BevestigKnop from '#lib/admin/BevestigKnop.svelte';
	import TicketVelden from '#lib/admin/TicketVelden.svelte';

	/**
	 * @type {{
	 *   ticket: { id: string, dag: string, soort: string, label: string, inkoopCent: number, verkoopCent: number, inkoop: string, verkoop: string,
	 *             status: string, gereserveerdTot: string | null, ordernummer: string | null, terugzetbaar: boolean },
	 *   form?: any
	 * }}
	 */
	let { ticket, form = null } = $props();

	// Melding of fouten van de laatste actie, alleen als die over DIT ticket ging.
	let mijnForm = $derived(form?.actie === 'ticket' && form.ticketId === ticket.id ? form : null);
	let bewerken = $state(false);
	let bezig = $state(false);

	$effect.pre(() => {
		// Bij fouten in het bewerkformulier blijft het open.
		if (mijnForm?.fouten) bewerken = true;
	});

	const tijd = new Intl.DateTimeFormat('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' });
	const marge = $derived(ticket.verkoopCent - ticket.inkoopCent);
</script>

<li class="ticketkaart status-rand-{ticket.status}">
	<div class="ticketkop">
		<strong>{ticket.label}</strong>
		<span class="status status-{ticket.status}">{ticket.status}</span>
	</div>

	<div class="ticketprijzen klein">
		<span>Verkoop <strong>{formatEuro(ticket.verkoopCent)}</strong></span>
		<span class="zacht">Inkoop {formatEuro(ticket.inkoopCent)}</span>
		<span class:negatief={marge < 0} class:zacht={marge >= 0}>Marge {formatEuro(marge)}</span>
	</div>

	{#if ticket.status === 'gereserveerd'}
		<p class="zacht klein">
			In iemands betaling{ticket.gereserveerdTot ? `, tot ${tijd.format(new Date(ticket.gereserveerdTot))}` : ''}{ticket.ordernummer
				? ` (order ${ticket.ordernummer})`
				: ''}. Niet te bewerken.
		</p>
	{:else if ticket.status === 'verkocht'}
		<p class="zacht klein">Verkocht{ticket.ordernummer ? ` (order ${ticket.ordernummer})` : ''}. Niet te bewerken.</p>
	{:else if ticket.status === 'vervallen' && !ticket.terugzetbaar}
		<p class="zacht klein">Vervallen via een refund{ticket.ordernummer ? ` (order ${ticket.ordernummer})` : ''}.</p>
	{/if}

	{#if mijnForm?.melding}
		<p class="admin-melding fout" role="alert">{mijnForm.melding}</p>
	{:else if mijnForm?.ok}
		<p class="admin-melding refund-ok" role="status">{mijnForm.ok}</p>
	{/if}

	{#if ticket.status === 'beschikbaar'}
		<div class="ticketacties">
			<details class="bewerk" bind:open={bewerken}>
				<summary>Bewerken</summary>
				<form
					method="POST"
					action="?/ticketBewerken"
					class="admin-formulier ticketvelden"
					use:enhance={() => {
						bezig = true;
						return async ({ result, update }) => {
							await update({ reset: false });
							bezig = false;
							if (result.type === 'success') bewerken = false;
						};
					}}
				>
					<input type="hidden" name="ticket_id" value={ticket.id} />
					<TicketVelden waarden={mijnForm?.waarden ?? ticket} fouten={mijnForm?.fouten} />
					<button type="submit" class="breed" disabled={bezig}>{bezig ? 'Bezig…' : 'Opslaan'}</button>
				</form>
			</details>

			<BevestigKnop
				actie="?/ticketVervallen"
				velden={{ ticket_id: ticket.id }}
				label="Op vervallen zetten"
				vraag="Dit ticket gaat uit de verkoop. Je kunt het later terugzetten."
				bevestig="Ja, zet op vervallen"
			/>
		</div>
	{:else if ticket.terugzetbaar}
		<div class="ticketacties">
			<BevestigKnop
				actie="?/ticketTerugzetten"
				velden={{ ticket_id: ticket.id }}
				label="Terugzetten naar beschikbaar"
				vraag="Weet je het zeker? Het ticket komt dan direct weer te koop in de winkel."
				bevestig="Ja, zet terug naar beschikbaar"
				soort="gewoon"
			/>
		</div>
	{/if}
</li>
