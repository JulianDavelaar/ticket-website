<script>
	import Seo from '#lib/Seo.svelte';
	import { enhance } from '$app/forms';
	import Honeypot from '#lib/Honeypot.svelte';
	import EventKiezer from '#lib/EventKiezer.svelte';
	import { BEKENDE_EVENTS } from '#lib/bekende-events.js';
	import Strepen from '#lib/Strepen.svelte';
	import { PLEKKEN, imgBron } from '#lib/afbeeldingen.js';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data, form } = $props();

	const fout = (veld) => form?.fouten?.[veld];
	const waarde = (veld, standaard = '') => form?.waarden?.[veld] ?? standaard;

	// Sfeerfoto: zie PLEKKEN.aanvragen in src/lib/afbeeldingen.js
	const foto = PLEKKEN.aanvragen;
	const fotoBron = foto ? imgBron(foto) : null;

	// Gekozen event (uit de lijst) of vrije tekst
	let naam = $state('');
	let eventId = $state('');
	let dag = $state('');
	let soort = $state('');
	$effect.pre(() => {
		naam = waarde('event_naam');
		eventId = waarde('event_id');
		dag = waarde('dag');
		soort = waarde('soort');
	});

	/** @type {ReturnType<typeof EventKiezer> | undefined} */
	let kiezer = $state();

	const gekozen = $derived(data.events.find((e) => e.id === eventId) ?? null);
	const dagen = $derived(gekozen?.opties ?? []);
	// Soorten van de gekozen dag; zonder dag ("Maakt niet uit") alle soorten van het event
	const soorten = $derived(
		dag
			? (dagen.find((d) => d.dag === dag)?.soorten ?? [])
			: [...new Set(dagen.flatMap((d) => d.soorten))].sort((a, b) => a.localeCompare(b, 'nl'))
	);
	const heeftDagen = $derived(dagen.some((d) => d.dag));

	function bijKeuze() {
		dag = '';
		soort = '';
	}

	function zelfTypen() {
		eventId = '';
		naam = '';
		bijKeuze();
		kiezer?.focus();
	}
</script>

<Seo
	titel="Tickets aanvragen voor een uitverkocht event | {w.handelsnaam}"
	omschrijving="Staat jouw event er niet tussen? Vraag vrijblijvend tickets aan voor een uitverkocht festival, concert of show. Wij kijken wat we voor je kunnen regelen."
/>

<div class="aanvragen">
	<div class="paginakop">
		<Strepen hoek="rechtsboven" class="strepen-klein" />
		<h1>Tickets aanvragen</h1>
		<p class="inleiding">
			Uitverkocht, maar wil je er zó graag bij zijn? Vertel ons welk event je zoekt, dan gaan we voor je op
			zoek. Vrijblijvend, natuurlijk.
		</p>
	</div>

	{#if foto && fotoBron}
		<img
			class="aanvragen-foto"
			src={fotoBron.src}
			srcset={fotoBron.srcset}
			sizes={fotoBron.srcset ? '(min-width: 700px) 640px, 100vw' : undefined}
			width={fotoBron.width}
			height={fotoBron.height}
			alt={foto.alt}
		/>
	{/if}

	{#if data.verzonden}
		<div class="melding goed" role="status">
			<strong>Bedankt, je aanvraag is binnen.</strong>
			We kijken of we tickets kunnen regelen en nemen contact met je op via het e-mailadres dat je
			hebt opgegeven.
		</div>
		<p><a href="/tickets">Bekijk intussen de beschikbare tickets</a></p>
	{:else}
		<form method="POST" use:enhance class="formulier kaart-formulier" novalidate>
			<Honeypot />

			<div class="veld">
				<label for="event_naam">Welk event zoek je?</label>
				<EventKiezer
					bind:this={kiezer}
					events={data.events}
					bekend={BEKENDE_EVENTS}
					bind:naam
					bind:eventId
					fout={fout('event_naam')}
					onkies={bijKeuze}
				/>
				<p class="klein zacht" id="event-uitleg">
					{#if gekozen}
						{gekozen.datumTekst} · {gekozen.locatie}.
						<button type="button" class="tekstknop" onclick={zelfTypen}>Ander event? Typ het zelf</button>
					{:else}
						Begin te typen en kies uit de lijst. Staat je event er niet tussen? Typ het zelf.
					{/if}
				</p>
				{#if fout('event_naam')}<p class="veld-fout" id="fout-event_naam">{fout('event_naam')}</p>{/if}
			</div>

			{#if gekozen && heeftDagen}
				<div class="veld">
					<label for="dag">Welke dag? <span class="optioneel">(optioneel)</span></label>
					<select id="dag" name="dag" bind:value={dag} onchange={() => (soort = '')}>
						<option value="">Maakt niet uit</option>
						{#each dagen.filter((d) => d.dag) as d (d.dag)}
							<option value={d.dag}>{d.dag}</option>
						{/each}
					</select>
				</div>
			{/if}

			{#if gekozen && soorten.length > 0}
				<div class="veld">
					<label for="soort">Welk soort ticket? <span class="optioneel">(optioneel)</span></label>
					<select id="soort" name="soort" bind:value={soort}>
						<option value="">Maakt niet uit</option>
						{#each soorten as s (s)}
							<option value={s}>{s}</option>
						{/each}
					</select>
				</div>
			{/if}

			<div class="veld-rij">
				{#if !gekozen}
					<div class="veld">
						<label for="datum">Datum</label>
						<input
							id="datum"
							name="datum"
							type="date"
							required
							min={data.vandaag}
							value={waarde('datum')}
							aria-invalid={fout('datum') ? 'true' : undefined}
							aria-describedby={fout('datum') ? 'fout-datum' : undefined}
						/>
						{#if fout('datum')}<p class="veld-fout" id="fout-datum">{fout('datum')}</p>{/if}
					</div>
				{/if}

				<div class="veld">
					<label for="aantal">Aantal tickets</label>
					<input
						id="aantal"
						name="aantal"
						type="number"
						inputmode="numeric"
						min="1"
						max="20"
						required
						value={waarde('aantal', '2')}
						aria-invalid={fout('aantal') ? 'true' : undefined}
						aria-describedby={fout('aantal') ? 'fout-aantal' : undefined}
					/>
					{#if fout('aantal')}<p class="veld-fout" id="fout-aantal">{fout('aantal')}</p>{/if}
				</div>
			</div>

			<div class="veld">
				<label for="email">E-mailadres</label>
				<input
					id="email"
					name="email"
					type="email"
					autocomplete="email"
					required
					value={waarde('email')}
					aria-invalid={fout('email') ? 'true' : undefined}
					aria-describedby={fout('email') ? 'fout-email' : undefined}
				/>
				{#if fout('email')}<p class="veld-fout" id="fout-email">{fout('email')}</p>{/if}
			</div>

			<div class="veld">
				<label for="telefoon">Telefoon <span class="optioneel">(optioneel)</span></label>
				<input
					id="telefoon"
					name="telefoon"
					type="tel"
					autocomplete="tel"
					value={waarde('telefoon')}
					aria-invalid={fout('telefoon') ? 'true' : undefined}
					aria-describedby={fout('telefoon') ? 'fout-telefoon' : undefined}
				/>
				{#if fout('telefoon')}<p class="veld-fout" id="fout-telefoon">{fout('telefoon')}</p>{/if}
			</div>

			<button type="submit" class="knop">Aanvraag versturen</button>
			<p class="klein zacht">
				We gebruiken je gegevens alleen om op je aanvraag te reageren. Zie de
				<a href="/privacy">privacyverklaring</a>.
			</p>
		</form>
	{/if}
</div>
