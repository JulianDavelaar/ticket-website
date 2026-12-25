<!-- Tickets aanvragen (homepage). De server verwerkt hem met src/lib/server/aanvragen.js. -->
<script>
	import { enhance } from '$app/forms';
	import Honeypot from '#lib/Honeypot.svelte';
	import EventKiezer from '#lib/EventKiezer.svelte';
	import Veld from '#lib/Veld.svelte';
	import { BEKENDE_EVENTS } from '#lib/bekende-events.js';
	import { verstuur } from '#lib/verstuur.js';

	/** @type {{ events: any[], vandaag: string, resultaat?: { verzonden?: boolean, fouten?: Record<string, string>, waarden?: Record<string, string> } }} */
	let { events, vandaag, resultaat } = $props();

	const fouten = $derived(resultaat?.fouten ?? {});
	const waarden = $derived(resultaat?.waarden ?? {});

	// Gekozen event (uit de lijst) of vrije tekst; na een fout wat de bezoeker al had ingevuld
	let naam = $derived(waarden.event_naam ?? '');
	let eventId = $derived(waarden.event_id ?? '');
	let dag = $derived(waarden.dag ?? '');
	let soort = $derived(waarden.soort ?? '');

	/** @type {ReturnType<typeof EventKiezer> | undefined} */
	let kiezer = $state();

	const gekozen = $derived(events.find((e) => e.id === eventId));
	const dagen = $derived(gekozen?.opties ?? []);
	// Soorten van de gekozen dag; zonder dag ("Maakt niet uit") alle soorten van het event
	const soorten = $derived(
		[...new Set(dagen.filter((d) => !dag || d.dag === dag).flatMap((d) => d.soorten))].sort((a, b) =>
			a.localeCompare(b, 'nl')
		)
	);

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

{#if resultaat?.verzonden}
	<div class="melding goed" role="status">
		<strong>Bedankt, je aanvraag is binnen.</strong>
		We kijken of we tickets kunnen regelen en nemen contact met je op via het e-mailadres dat je hebt opgegeven.
	</div>
{:else}
	<form method="POST" action="/?/aanvragen#aanvragen" use:enhance={verstuur} class="formulier" novalidate>
		<Honeypot />

		<div class="veld">
			<label for="event_naam">Welk event zoek je?</label>
			<EventKiezer
				bind:this={kiezer}
				{events}
				bekend={BEKENDE_EVENTS}
				bind:naam
				bind:eventId
				fout={fouten.event_naam}
				onkies={bijKeuze}
			/>
			<p class="klein zacht" id="event-uitleg">
				{#if gekozen}
					{gekozen.datumTekst} · {gekozen.locatie}.
					<button type="button" class="tekstknop" onclick={zelfTypen}>Ander event? Typ het zelf</button>
				{:else}
					Kies uit de lijst of typ het zelf.
				{/if}
			</p>
			{#if fouten.event_naam}<p class="veld-fout" id="fout-event_naam">{fouten.event_naam}</p>{/if}
		</div>

		{#if dagen.some((d) => d.dag)}
			<Veld label="Welke dag?" name="dag" optioneel>
				{#snippet children(attributen)}
					<select {...attributen} bind:value={dag} onchange={() => (soort = '')}>
						<option value="">Maakt niet uit</option>
						{#each dagen.filter((d) => d.dag) as d (d.dag)}<option>{d.dag}</option>{/each}
					</select>
				{/snippet}
			</Veld>
		{/if}

		{#if soorten.length > 0}
			<Veld label="Welk soort ticket?" name="soort" optioneel>
				{#snippet children(attributen)}
					<select {...attributen} bind:value={soort}>
						<option value="">Maakt niet uit</option>
						{#each soorten as s (s)}<option>{s}</option>{/each}
					</select>
				{/snippet}
			</Veld>
		{/if}

		<div class="veld-rij">
			{#if !gekozen}
				<Veld label="Datum" name="datum" type="date" min={vandaag} value={waarden.datum} fout={fouten.datum} />
			{/if}
			<Veld
				label="Aantal tickets"
				name="aantal"
				type="number"
				inputmode="numeric"
				min="1"
				max="20"
				value={waarden.aantal ?? '2'}
				fout={fouten.aantal}
			/>
		</div>

		<Veld label="E-mailadres" name="email" type="email" autocomplete="email" value={waarden.email} fout={fouten.email} />
		<Veld
			label="Telefoon"
			name="telefoon"
			type="tel"
			autocomplete="tel"
			optioneel
			value={waarden.telefoon}
			fout={fouten.telefoon}
		/>

		<button type="submit" class="knop">Aanvraag versturen</button>
		<p class="klein zacht">
			Vrijblijvend. We gebruiken je gegevens alleen om op je aanvraag te reageren. Zie de
			<a href="/privacy">privacyverklaring</a>.
		</p>
	</form>
{/if}
