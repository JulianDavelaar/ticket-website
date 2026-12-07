<!--
	Herbruikbaar zoekveld met suggesties (bv. Plaats en Locatie / zaal in de admin).
	Toegankelijk combobox-patroon (WAI-ARIA 1.2, "list autocomplete"):
	  ↓ / ↑      door de suggesties
	  Enter      kies de gemarkeerde suggestie
	  Escape     lijst sluiten (nog een keer: veld leegmaken)
	  Tab        verder naar het volgende veld
	Op mobiel: tik op een suggestie.
	Zonder JavaScript is het een gewoon tekstveld; de server controleert dan de invoer.

	Gebruik:
	  <Autocomplete id="plaats" name="plaats" bind:waarde zoek={(tekst) => [...]} onkies={(s) => ...} />
	zoek(tekst) geeft een lijst { waarde, tekst, extra? } terug (max. ±8):
	  waarde  wat er in het veld komt als je hem kiest
	  tekst   wat er in de lijst staat
	  extra   klein en grijs erachter (bv. de provincie)
-->
<script>
	/**
	 * @typedef {{ waarde: string, tekst: string, extra?: string }} Suggestie
	 * @type {{
	 *   id: string,
	 *   name: string,
	 *   waarde?: string,
	 *   zoek: (tekst: string) => Suggestie[],
	 *   onkies?: (suggestie: Suggestie) => void,
	 *   oninput?: (tekst: string) => void,
	 *   onblur?: () => void,
	 *   required?: boolean,
	 *   maxlength?: number,
	 *   placeholder?: string,
	 *   ongeldig?: boolean,
	 *   beschrijving?: string,
	 *   lijstLabel?: string,
	 *   geenTreffersTekst?: string,
	 *   minTekens?: number
	 * }}
	 */
	let {
		id,
		name,
		waarde = $bindable(''),
		zoek,
		onkies = () => {},
		oninput: bijInvoer = () => {},
		onblur: bijVerlaten = () => {},
		required = false,
		maxlength = 150,
		placeholder = '',
		ongeldig = false,
		beschrijving = '',
		lijstLabel = 'Suggesties',
		geenTreffersTekst = 'Geen suggesties gevonden.',
		minTekens = 2
	} = $props();

	let open = $state(false);
	let actief = $state(-1);

	const suggesties = $derived(open ? zoek(waarde ?? '') : []);
	const genoegGetypt = $derived((waarde ?? '').trim().length >= minTekens);

	// Voor schermlezers: hoeveel suggesties er zijn (even wachten tot je klaar bent met typen)
	let aankondiging = $state('');
	let timer;
	$effect(() => {
		const tekst =
			!open || !genoegGetypt
				? ''
				: suggesties.length === 0
					? geenTreffersTekst
					: `${suggesties.length} ${suggesties.length === 1 ? 'suggestie' : 'suggesties'}. Gebruik pijl omlaag om te kiezen.`;
		clearTimeout(timer);
		timer = setTimeout(() => (aankondiging = tekst), 500);
		return () => clearTimeout(timer);
	});

	function kies(suggestie) {
		waarde = suggestie.waarde;
		open = false;
		actief = -1;
		onkies(suggestie);
	}

	function oninput() {
		open = true;
		actief = -1;
		bijInvoer(waarde);
	}

	function onkeydown(e) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			if (!open) open = true;
			else if (suggesties.length) actief = (actief + 1) % suggesties.length;
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			if (!open) open = true;
			else if (suggesties.length) actief = actief <= 0 ? suggesties.length - 1 : actief - 1;
		} else if (e.key === 'Enter') {
			if (open && actief >= 0 && suggesties[actief]) {
				e.preventDefault(); // niet het formulier versturen
				kies(suggesties[actief]);
			}
		} else if (e.key === 'Escape') {
			if (open && suggesties.length) {
				e.preventDefault();
				open = false;
				actief = -1;
			} else if (waarde) {
				e.preventDefault();
				waarde = '';
				oninput();
				open = false;
			}
		} else if (e.key === 'Tab') {
			open = false;
		}
	}
</script>

<div class="autocomplete">
	<input
		{id}
		{name}
		type="text"
		role="combobox"
		aria-autocomplete="list"
		aria-expanded={open && suggesties.length > 0}
		aria-controls="{id}-lijst"
		aria-activedescendant={open && actief >= 0 ? `${id}-optie-${actief}` : undefined}
		aria-describedby={beschrijving || undefined}
		aria-invalid={ongeldig ? 'true' : undefined}
		autocomplete="off"
		autocapitalize="words"
		spellcheck="false"
		{required}
		{maxlength}
		{placeholder}
		bind:value={waarde}
		{oninput}
		{onkeydown}
		onfocus={() => (open = true)}
		onblur={() => {
			open = false;
			actief = -1;
			bijVerlaten();
		}}
	/>

	<ul id="{id}-lijst" role="listbox" aria-label={lijstLabel} class="autocomplete-lijst" hidden={!open || suggesties.length === 0}>
		{#each suggesties as suggestie, i (suggestie.waarde + '|' + (suggestie.extra ?? ''))}
			<!-- mousedown + preventDefault: het veld houdt de focus, zodat de lijst niet eerst sluit.
			     click (ook bij tikken op mobiel) kiest; scrollen door de lijst kiest niets.
			     Met het toetsenbord kies je via het invoerveld (pijltjes + Enter), dus geen keydown hier. -->
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<li
				id="{id}-optie-{i}"
				role="option"
				aria-selected={i === actief}
				class:actief={i === actief}
				onmousedown={(e) => e.preventDefault()}
				onclick={() => kies(suggestie)}
			>
				<span class="autocomplete-tekst">{suggestie.tekst}</span>
				{#if suggestie.extra}<span class="autocomplete-extra">{suggestie.extra}</span>{/if}
			</li>
		{/each}
	</ul>

	<p class="visueel-verborgen" aria-live="polite">{aankondiging}</p>
</div>

<style>
	.autocomplete {
		position: relative;
		font-weight: 400;
	}

	.autocomplete-lijst {
		position: absolute;
		z-index: 20;
		top: calc(100% + 4px);
		left: 0;
		right: 0;
		margin: 0;
		padding: 4px 0;
		list-style: none;
		background: white;
		border: 1px solid #8f8f86;
		border-radius: var(--radius, 8px);
		box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
		max-height: 320px;
		overflow-y: auto;
	}

	.autocomplete-lijst[hidden] {
		display: none;
	}

	li {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding: 10px 12px;
		min-height: 44px; /* groot genoeg om op te tikken */
		box-sizing: border-box;
		cursor: pointer;
	}

	li:hover,
	li.actief {
		background: #f0efe9;
	}

	.autocomplete-tekst {
		min-width: 0;
	}

	.autocomplete-extra {
		flex-shrink: 0;
		font-size: 0.85em;
		color: var(--kleur-zacht, #64645e);
	}
</style>
