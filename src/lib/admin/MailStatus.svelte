<!--
	Mailstatus van één order: "✉ Mail verstuurd <tijd>" of "✉ Geen bevestiging verstuurd",
	met in het tweede geval een knop "Mail opnieuw sturen".
-->
<script>
	import { enhance } from '$app/forms';
	import { formatKortDatum } from '#lib/format.js';

	/**
	 * order: { id, mailVerstuurdOp }
	 * fout:  foutmelding van de laatste poging voor DEZE order (of null)
	 * @type {{ order: { id: string, mailVerstuurdOp: string | null }, fout?: string | null }}
	 */
	let { order, fout = null } = $props();

	let bezig = $state(false);
</script>

<div class="mailstatus">
	{#if order.mailVerstuurdOp}
		<span class="mail-ok">✉ Mail verstuurd {formatKortDatum(order.mailVerstuurdOp)}</span>
	{:else}
		<span class="mail-nee">✉ Geen bevestiging verstuurd</span>
		<form
			method="POST"
			action="?/mailOpnieuw"
			use:enhance={() => {
				bezig = true;
				return async ({ update }) => {
					await update();
					bezig = false;
				};
			}}
		>
			<input type="hidden" name="order_id" value={order.id} />
			<button type="submit" class="secundair klein-knop" disabled={bezig}>
				{bezig ? 'Bezig…' : 'Mail opnieuw sturen'}
			</button>
		</form>
	{/if}

	{#if fout}
		<p class="admin-melding fout" role="alert">{fout}</p>
	{/if}
</div>
