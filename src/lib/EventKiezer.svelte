<!--
	Eventveld voor /aanvragen: typen met een lijst suggesties (bestaande events).
	Toegankelijk combobox-patroon (WAI-ARIA 1.2, "list autocomplete"):
	  ↓ / ↑      door de suggesties
	  Enter      kies de gemarkeerde suggestie
	  Escape     lijst sluiten (nog een keer: veld leegmaken)
	  Tab        verder naar het volgende veld
	Kies je niets uit de lijst, dan is het gewoon vrije tekst.
	Zonder JavaScript is het een gewoon tekstveld.
-->
<script>
	/**
	 * @type {{
	 *   events: { id: string, naam: string, locatie: string, datumTekst: string }[],
	 *   naam?: string, eventId?: string, fout?: string,
	 *   onkies?: (event: { id: string, naam: string } | null) => void
	 * }}
	 */
	let { events, naam = $bindable(''), eventId = $bindable(''), fout = '', onkies = () => {} } = $props();

	const MAX_SUGGESTIES = 8;
	let open = $state(false);
	let actief = $state(-1);
	/** @type {HTMLInputElement | undefined} */
	let veld = $state();

	const normaal = (t) =>
		t
			.normalize('NFD')
			.replace(/[̀-ͯ]/g, '')
			.toLowerCase();

	const suggesties = $derived.by(() => {
		const zoek = normaal(naam.trim());
		const lijst = zoek
			? events.filter((e) => normaal(e.naam).includes(zoek) || normaal(e.locatie).includes(zoek))
			: events;
		return lijst.slice(0, MAX_SUGGESTIES);
	});

	// Voor schermlezers: hoeveel suggesties er zijn (pas na typen, niet bij elke toets direct)
	let aankondiging = $state('');
	let timer;
	$effect(() => {
		const tekst = !open
			? ''
			: suggesties.length === 0
				? 'Geen bestaand event gevonden. Je kunt de naam zelf typen.'
				: `${suggesties.length} ${suggesties.length === 1 ? 'event' : 'events'} gevonden. Gebruik pijl omlaag om te kiezen.`;
		clearTimeout(timer);
		timer = setTimeout(() => (aankondiging = tekst), 500);
		return () => clearTimeout(timer);
	});

	function kies(event) {
		naam = event.naam;
		eventId = event.id;
		open = false;
		actief = -1;
		onkies(event);
	}

	function oninput() {
		// Zelf typen = (nog) geen gekozen event
		if (eventId) {
			eventId = '';
			onkies(null);
		}
		open = true;
		actief = -1;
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
			if (open) {
				e.preventDefault();
				open = false;
				actief = -1;
			} else if (naam) {
				e.preventDefault();
				naam = '';
				oninput();
				open = false;
			}
		} else if (e.key === 'Tab') {
			open = false;
		}
	}

	export function focus() {
		veld?.focus();
	}
</script>

<div class="kiezer">
	<input
		bind:this={veld}
		id="event_naam"
		name="event_naam"
		type="text"
		role="combobox"
		aria-autocomplete="list"
		aria-expanded={open && suggesties.length > 0}
		aria-controls="event-suggesties"
		aria-activedescendant={open && actief >= 0 ? `event-optie-${actief}` : undefined}
		aria-describedby={fout ? 'fout-event_naam event-uitleg' : 'event-uitleg'}
		aria-invalid={fout ? 'true' : undefined}
		autocomplete="off"
		required
		maxlength="200"
		bind:value={naam}
		{oninput}
		{onkeydown}
		onfocus={() => (open = true)}
		onblur={() => (open = false)}
	/>
	<input type="hidden" name="event_id" value={eventId} />

	<ul id="event-suggesties" role="listbox" aria-label="Bestaande events" class="kiezer-lijst" hidden={!open || suggesties.length === 0}>
		{#each suggesties as event, i (event.id)}
			<!-- onpointerdown + preventDefault: het veld houdt de focus (anders sluit de lijst eerst) -->
			<li
				id="event-optie-{i}"
				role="option"
				aria-selected={i === actief}
				class:actief={i === actief}
				onpointerdown={(e) => {
					e.preventDefault();
					kies(event);
				}}
			>
				<strong>{event.naam}</strong>
				<span>{event.datumTekst} · {event.locatie}</span>
			</li>
		{/each}
	</ul>

	<p class="visueel-verborgen" aria-live="polite">{aankondiging}</p>
</div>
