<!--
	Mailstatus van één order, met een knop om hem (opnieuw) te sturen als hij er niet is.
	  soort="bevestiging" (standaard): de bevestigingsmail na betalen
	  soort="geleverd": de mail "Je tickets zijn verstuurd" met de Trustpilot-knop
-->
<script>
	import { enhance } from '$app/forms';
	import { formatKortDatum } from '#lib/format.js';

	/**
	 * order: { id, mailVerstuurdOp, geleverdMailOp }
	 * fout:  foutmelding van de laatste poging voor DEZE order (of null)
	 * @type {{
	 *   order: { id: string, mailVerstuurdOp: string | null, geleverdMailOp?: string | null },
	 *   soort?: 'bevestiging' | 'geleverd',
	 *   fout?: string | null
	 * }}
	 */
	let { order, soort = 'bevestiging', fout = null } = $props();

	const instellingen = {
		bevestiging: {
			ja: 'Bevestiging verstuurd',
			nee: 'Geen bevestiging verstuurd',
			actie: '?/mailOpnieuw',
			knop: 'Mail opnieuw sturen'
		},
		geleverd: {
			ja: 'Geleverd-mail verstuurd',
			nee: 'Geen geleverd-mail verstuurd',
			actie: '?/geleverdMailOpnieuw',
			knop: 'Geleverd-mail sturen'
		}
	};
	const s = $derived(instellingen[soort]);
	const verstuurdOp = $derived(soort === 'geleverd' ? order.geleverdMailOp : order.mailVerstuurdOp);

	let bezig = $state(false);
</script>

<div class="mailstatus">
	{#if verstuurdOp}
		<span class="mail-ok">✉ {s.ja} {formatKortDatum(verstuurdOp)}</span>
	{:else}
		<span class="mail-nee">✉ {s.nee}</span>
		<form
			method="POST"
			action={s.actie}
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
				{bezig ? 'Bezig…' : s.knop}
			</button>
		</form>
	{/if}

	{#if fout}
		<p class="admin-melding fout" role="alert">{fout}</p>
	{/if}
</div>
