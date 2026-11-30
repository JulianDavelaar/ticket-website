<!--
	Knop "Terugbetalen" met bevestiging in twee stappen, zonder JavaScript:
	1. tik op "Terugbetalen" → er klapt een blok open met bedrag en reden-keuze
	2. pas "Bevestig terugbetaling" verstuurt de form action
-->
<script>
	import { enhance } from '$app/forms';
	import { formatEuro } from '#lib/format.js';
	import { REFUND_REDENEN } from '#lib/refunds.js';

	/**
	 * order: de order om terug te betalen
	 * fout:  foutmelding van de laatste poging voor DEZE order (of null)
	 * @type {{ order: { id: string, ordernummer: string, bedragCent: number, status: string }, fout?: string | null }}
	 */
	let { order, fout = null } = $props();

	let bezig = $state(false);
</script>

<!-- Bij een fout blijft het blok open, zodat je de melding hier ziet (ook op een telefoon). -->
<details class="refund" open={fout ? true : undefined}>
	<summary>Terugbetalen</summary>

	<form
		method="POST"
		action="?/terugbetalen"
		use:enhance={() => {
			bezig = true;
			return async ({ update }) => {
				await update();
				bezig = false;
			};
		}}
	>
		<input type="hidden" name="order_id" value={order.id} />

		{#if fout}
			<p class="admin-melding fout" role="alert">{fout}</p>
		{/if}

		<p class="refund-bedrag">
			Volledig terugbetalen: <strong>{formatEuro(order.bedragCent)}</strong>
			<span class="zacht">(order <code>{order.ordernummer}</code>)</span>
		</p>

		<fieldset>
			<legend>Reden (verplicht)</legend>
			{#each Object.entries(REFUND_REDENEN) as [code, reden] (code)}
				<label>
					<input type="radio" name="reden" value={code} required />
					<span>
						{reden.label}
						<small class="zacht">{reden.uitleg}</small>
					</span>
				</label>
			{/each}
		</fieldset>

		{#if order.status === 'geleverd'}
			<p class="admin-melding waarschuwing">
				Deze order is al geleverd: de koper heeft het ticket al. Kies "Koper zag ervan af" alleen als
				je zeker weet dat het oude ticket niet meer gebruikt kan worden, anders verkoop je het
				misschien twee keer.
			</p>
		{/if}

		<button type="submit" class="knop-refund" disabled={bezig}>
			{bezig ? 'Bezig…' : `Bevestig terugbetaling van ${formatEuro(order.bedragCent)}`}
		</button>
	</form>
</details>
