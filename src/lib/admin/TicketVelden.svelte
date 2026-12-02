<!-- Velden type, inkoopprijs en verkoopprijs (en eventueel aantal), voor toevoegen en bewerken. -->
<script>
	import { formatEuro } from '#lib/format.js';

	/**
	 * @type {{
	 *   waarden: { dag?: string, soort?: string, inkoop: string, verkoop: string, aantal?: string },
	 *   fouten?: Record<string, string>,
	 *   metAantal?: boolean,
	 *   max?: number
	 * }}
	 */
	let { waarden, fouten = {}, metAantal = false, max = 50 } = $props();

	// Lokale kopie, zodat de server na opslaan nieuwe waarden kan terugzetten
	// (bv. aantal weer op 1 na het toevoegen).
	let inkoop = $state('');
	let verkoop = $state('');
	let aantal = $state('1');
	$effect.pre(() => {
		inkoop = waarden.inkoop;
		verkoop = waarden.verkoop;
		aantal = waarden.aantal ?? '1';
	});

	// Marge alvast tonen terwijl je typt (de server controleert alles opnieuw).
	const naarCent = (tekst) => {
		const m = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(String(tekst).replace(/[€\s]/g, ''));
		return m ? Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0')) : null;
	};
	let marge = $derived.by(() => {
		const i = naarCent(inkoop);
		const v = naarCent(verkoop);
		return i === null || v === null ? null : v - i;
	});
</script>

<!-- Dag en soort: tekstveld met suggesties. De lijsten (datalist "dag-suggesties" en
     "soort-suggesties") staan één keer op de pagina. Kies een bestaande waarde of typ een nieuwe. -->
<label>
	<span>Dag <small class="zacht">(leeg = eendaags)</small></span>
	<input
		name="dag"
		value={waarden.dag ?? ''}
		list="dag-suggesties"
		maxlength="40"
		autocomplete="off"
		placeholder="bv. Zaterdag"
		aria-invalid={fouten.dag ? 'true' : undefined}
	/>
	{#if fouten.dag}<small class="veldfout">{fouten.dag}</small>{/if}
</label>

<label>
	<span>Soort</span>
	<input
		name="soort"
		value={waarden.soort ?? ''}
		list="soort-suggesties"
		required
		maxlength="100"
		autocomplete="off"
		placeholder="bv. Regular of VIP"
		aria-invalid={fouten.soort ? 'true' : undefined}
	/>
	{#if fouten.soort}<small class="veldfout">{fouten.soort}</small>{/if}
</label>


<label>
	<span>Inkoop (€)</span>
	<input
		name="inkoop"
		bind:value={inkoop}
		inputmode="decimal"
		required
		placeholder="0,00"
		autocomplete="off"
		aria-invalid={fouten.inkoop ? 'true' : undefined}
	/>
	{#if fouten.inkoop}<small class="veldfout">{fouten.inkoop}</small>{/if}
</label>

<label>
	<span>Verkoop (€)</span>
	<input
		name="verkoop"
		bind:value={verkoop}
		inputmode="decimal"
		required
		placeholder="0,00"
		autocomplete="off"
		aria-invalid={fouten.verkoop ? 'true' : undefined}
	/>
	{#if fouten.verkoop}<small class="veldfout">{fouten.verkoop}</small>{/if}
</label>

{#if metAantal}
	<label>
		<span>Aantal</span>
		<input
			type="number"
			name="aantal"
			bind:value={aantal}
			min="1"
			{max}
			step="1"
			inputmode="numeric"
			required
			aria-invalid={fouten.aantal ? 'true' : undefined}
		/>
		{#if fouten.aantal}<small class="veldfout">{fouten.aantal}</small>{/if}
	</label>
{/if}

{#if marge !== null}
	<p class="breed marge-regel klein" class:negatief={marge < 0}>
		Marge per ticket: {formatEuro(marge)}{marge < 0 ? ' – lager dan de inkoopprijs!' : ''}
	</p>
{/if}
