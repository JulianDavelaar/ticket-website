<!--
	Zoekbalk van de winkel (homepage en /tickets). Zoekt in ALLE events met beschikbare
	tickets op onze site, op naam (dus ook artiest) of plaats/zaal.

	- Zonder JavaScript is het een gewoon formulier: Enter of "Zoeken" gaat naar /tickets?q=…
	- Met JavaScript verschijnen al tijdens het typen suggesties onder de zoekbalk. De lijst
	  komt één keer van /api/zoeken en wordt daarna in de browser gefilterd (src/lib/zoeken.js,
	  dezelfde zoekfunctie als de resultatenpagina).
	- Pas als er niets gevonden wordt, staat er een kleine link naar /aanvragen.

	Gebruik: <Zoekbalk />  of  <Zoekbalk waarde={data.zoekterm} licht />
-->
<script>
	import { goto } from '$app/navigation';
	import { formatEuro } from '#lib/format.js';
	import { zoekEvents } from '#lib/zoeken.js';

	/** @type {{ waarde?: string, licht?: boolean, id?: string }} */
	let { waarde = '', licht = false, id = 'zoek' } = $props();

	const MIN_TEKENS = 2;
	const MAX_SUGGESTIES = 6;

	// Volgt de zoekterm uit de URL (bv. na terug-knop), maar is ook gewoon te typen
	let term = $derived(waarde);
	let open = $state(false);
	let actief = $state(-1);
	/** @type {{ naam: string, slug: string, datum: string, locatie: string, vanafCent: number | null }[] | null} */
	let events = $state(null);
	let laden = null;

	const lijstId = $derived(`${id}-suggesties`);

	// "za 12 jun 2027" – kort genoeg voor een telefoonscherm
	const datum = new Intl.DateTimeFormat('nl-NL', {
		weekday: 'short',
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'Europe/Amsterdam'
	});

	function haalEventsOp() {
		laden ??= fetch('/api/zoeken')
			.then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
			.then((lijst) => (events = lijst))
			.catch(() => (laden = null)); // lukt het niet, dan werkt de zoekknop gewoon
	}

	const zoekt = $derived(term.trim().length >= MIN_TEKENS);
	const gevonden = $derived(zoekt && events ? zoekEvents(events, term) : []);
	const getoond = $derived(gevonden.slice(0, MAX_SUGGESTIES));
	const zoekUrl = $derived(`/tickets?q=${encodeURIComponent(term.trim())}`);
	// Kiesbare regels: de getoonde events, plus "Bekijk alle …" als er meer zijn
	const regels = $derived([
		...getoond.map((e) => `/event/${e.slug}`),
		...(gevonden.length > MAX_SUGGESTIES ? [zoekUrl] : [])
	]);
	const zichtbaar = $derived(open && zoekt && events !== null);

	function bijTypen() {
		open = true;
		actief = -1;
		haalEventsOp();
	}

	/** @param {KeyboardEvent} e */
	function bijToets(e) {
		if (e.key === 'Escape') {
			open = false;
			actief = -1;
		} else if (e.key === 'ArrowDown' && regels.length) {
			e.preventDefault();
			open = true;
			actief = (actief + 1) % regels.length;
		} else if (e.key === 'ArrowUp' && regels.length) {
			e.preventDefault();
			actief = actief <= 0 ? regels.length - 1 : actief - 1;
		} else if (e.key === 'Enter' && zichtbaar && actief >= 0) {
			// Met de pijltjes een suggestie gekozen: daarheen. Anders gewoon het formulier versturen.
			e.preventDefault();
			open = false;
			goto(regels[actief]);
		}
	}

	/** Sluiten als de focus buiten de zoekbalk en de suggesties gaat. */
	function bijFocusWeg(/** @type {FocusEvent} */ e) {
		const naar = /** @type {Node | null} */ (e.relatedTarget);
		if (!naar || !(/** @type {HTMLElement} */ (e.currentTarget).contains(naar))) open = false;
	}
</script>

<div class="zoekvak" class:zoekvak-licht={licht} onfocusout={bijFocusWeg}>
	<form class="zoekbalk" class:zoekbalk-licht={licht} method="GET" action="/tickets" role="search">
		<label for={id} class="visueel-verborgen">Zoek in alle beschikbare events op event, artiest of plaats</label>
		<input
			{id}
			name="q"
			type="search"
			placeholder="Event, artiest of plaats"
			autocomplete="off"
			enterkeyhint="search"
			role="combobox"
			aria-autocomplete="list"
			aria-controls={lijstId}
			aria-expanded={zichtbaar && getoond.length > 0}
			aria-activedescendant={zichtbaar && actief >= 0 ? `${lijstId}-${actief}` : undefined}
			bind:value={term}
			oninput={bijTypen}
			onfocus={() => {
				haalEventsOp();
				open = true;
			}}
			onkeydown={bijToets}
		/>
		<button type="submit" class="knop">Zoeken</button>
	</form>

	<!-- mousedown tegenhouden: zo blijft de focus in het zoekveld en verdwijnt de lijst niet vóór de klik -->
	<div class="suggesties" hidden={!zichtbaar} onmousedown={(e) => e.preventDefault()} role="presentation">
		<p class="visueel-verborgen" role="status">
			{#if zichtbaar}
				{gevonden.length === 0
					? 'Geen events gevonden'
					: `${gevonden.length} ${gevonden.length === 1 ? 'event' : 'events'} gevonden`}
			{/if}
		</p>

		<ul id={lijstId} role="listbox" aria-label="Gevonden events">
			{#each getoond as event, i (event.slug)}
				<li role="option" id="{lijstId}-{i}" aria-selected={actief === i}>
					<a href="/event/{event.slug}" class="suggestie" class:actief={actief === i} tabindex="-1">
						<span class="suggestie-naam">{event.naam}</span>
						<span class="suggestie-info">
							{datum.format(new Date(event.datum))}{event.locatie ? ` · ${event.locatie}` : ''}
						</span>
						{#if event.vanafCent != null}
							<span class="suggestie-prijs">vanaf {formatEuro(event.vanafCent)}</span>
						{/if}
					</a>
				</li>
			{/each}
			{#if gevonden.length > MAX_SUGGESTIES}
				<li role="option" id="{lijstId}-{getoond.length}" aria-selected={actief === getoond.length}>
					<a href={zoekUrl} class="suggestie suggestie-alles" class:actief={actief === getoond.length} tabindex="-1">
						Bekijk alle {gevonden.length} events voor “{term.trim()}” →
					</a>
				</li>
			{/if}
		</ul>

		{#if gevonden.length === 0}
			<p class="suggesties-leeg">
				Geen events gevonden voor “{term.trim()}”.
				<a href="/aanvragen" class="aanvraag-link">Staat jouw event er niet bij? Vraag het aan</a>
			</p>
		{/if}
	</div>
</div>

<style>
	.zoekvak {
		position: relative;
		z-index: 5; /* suggesties over de hero-foto heen */
		max-width: 520px;
	}

	.suggesties {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		right: 0;
		background: var(--kleur-vlak);
		border: 1px solid var(--kleur-rand);
		border-radius: 16px;
		box-shadow: 0 12px 32px rgb(16 24 64 / 0.16);
		overflow: hidden;
	}

	.suggesties[hidden] {
		display: none;
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	li + li {
		border-top: 1px solid var(--kleur-rand);
	}

	.suggestie {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 2px 12px;
		padding: 12px 16px;
		color: var(--kleur-tekst);
		text-decoration: none;
	}

	.suggestie.actief,
	.suggestie:focus-visible {
		background: var(--kleur-merk-tint);
	}

	@media (hover: hover) and (pointer: fine) {
		.suggestie:hover {
			background: var(--kleur-merk-tint);
		}
	}

	.suggestie-naam {
		font-weight: 700;
		grid-column: 1;
	}

	.suggestie-info {
		grid-column: 1;
		font-size: 0.88rem;
		color: var(--kleur-tekst-zacht);
	}

	.suggestie-prijs {
		grid-column: 2;
		grid-row: 1 / span 2;
		align-self: center;
		font-size: 0.88rem;
		font-weight: 650;
		white-space: nowrap;
	}

	.suggestie-alles {
		display: block;
		font-weight: 650;
		color: var(--kleur-merk-helder);
	}

	.suggesties-leeg {
		margin: 0;
		padding: 12px 16px;
		font-size: 0.92rem;
		color: var(--kleur-tekst-zacht);
	}

	.aanvraag-link {
		display: block;
		margin-top: 4px;
		font-size: 0.85rem;
	}

	/* De marges van het formulier gelden nu voor het hele zoekvak */
	.zoekvak :global(.zoekbalk) {
		max-width: none;
	}

	/* Zonder dit telt de standaardbreedte van het invoerveld mee als "minimale breedte"
	   en duwt de Zoeken-knop op een smal scherm (390px) buiten beeld. */
	.zoekvak :global(.zoekbalk input) {
		width: 0;
	}

	.zoekvak-licht {
		margin: 0 0 var(--ruimte);
	}

	.zoekvak-licht :global(.zoekbalk-licht) {
		margin: 0;
	}
</style>
