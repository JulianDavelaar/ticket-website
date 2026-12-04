<!--
	Eventveld voor /aanvragen: typen met een lijst suggesties. Bovenaan de events die we
	verkopen (met datum), daaronder bekende festivals en locaties uit
	src/lib/bekende-events.js die we (nog) niet verkopen: die kun je ook aanvragen.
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
	 *   bekend?: { naam: string, soort: string }[],
	 *   naam?: string, eventId?: string, fout?: string,
	 *   onkies?: (event: { id: string, naam: string } | null) => void
	 * }}
	 */
	let { events, bekend = [], naam = $bindable(''), eventId = $bindable(''), fout = '', onkies = () => {} } = $props();

	const SOORT_TEKST = { festival: 'Festival', evenement: 'Evenement', locatie: 'Locatie' };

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

	// Eerst events die we verkopen; daarna (pas na 2 tekens) bekende namen die we niet verkopen.
	const suggesties = $derived.by(() => {
		const zoek = normaal(naam.trim());
		const inVerkoop = zoek
			? events.filter((e) => normaal(e.naam).includes(zoek) || normaal(e.locatie).includes(zoek))
			: events;
		const verkochteNamen = new Set(events.map((e) => normaal(e.naam)));
		const bekendeTreffers =
			zoek.length >= 2
				? bekend.filter((b) => normaal(b.naam).includes(zoek) && !verkochteNamen.has(normaal(b.naam)))
				: [];
		return [
			...inVerkoop.map((e) => ({ ...e, sleutel: e.id })),
			...bekendeTreffers.map((b) => ({ id: null, naam: b.naam, soort: b.soort, sleutel: 'bekend:' + b.naam }))
		].slice(0, MAX_SUGGESTIES);
	});

	// Voor schermlezers: hoeveel suggesties er zijn (pas na typen, niet bij elke toets direct)
	let aankondiging = $state('');
	let timer;
	$effect(() => {
		const tekst = !open
			? ''
			: suggesties.length === 0
				? 'Geen bestaand event gevonden. Je kunt de naam zelf typen.'
				: `${suggesties.length} ${suggesties.length === 1 ? 'suggestie' : 'suggesties'} gevonden. Gebruik pijl omlaag om te kiezen.`;
		clearTimeout(timer);
		timer = setTimeout(() => (aankondiging = tekst), 500);
		return () => clearTimeout(timer);
	});

	function kies(event) {
		naam = event.naam;
		open = false;
		actief = -1;
		if (event.id) {
			eventId = event.id;
			onkies(event);
		} else {
			// Bekend, maar (nog) niet in de verkoop: gewoon een aanvraag op naam
			eventId = '';
			onkies(null);
		}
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

	<ul id="event-suggesties" role="listbox" aria-label="Suggesties voor het event" class="kiezer-lijst" hidden={!open || suggesties.length === 0}>
		{#each suggesties as event, i (event.sleutel)}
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
				{#if event.id}
					<span>{event.datumTekst} · {event.locatie}</span>
				{:else}
					<span>{SOORT_TEKST[event.soort] ?? 'Event'} · nog niet in de verkoop, je kunt hem aanvragen</span>
				{/if}
			</li>
		{/each}
	</ul>

	<p class="visueel-verborgen" aria-live="polite">{aankondiging}</p>
</div>
