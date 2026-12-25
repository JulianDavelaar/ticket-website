<!--
	Tickets aan ons verkopen (homepage en /tickets-verkopen). De server verwerkt hem met
	src/lib/server/aanbiedingen.js; beide pagina's hebben daarvoor de action "verkopen".
-->
<script>
	import { enhance } from '$app/forms';
	import Honeypot from '#lib/Honeypot.svelte';
	import Veld from '#lib/Veld.svelte';
	import { BEKENDE_NAMEN } from '#lib/bekende-events.js';
	import { verstuur } from '#lib/verstuur.js';

	/** @type {{ events: { naam: string }[], vandaag: string, resultaat?: { verzonden?: boolean, fouten?: Record<string, string>, waarden?: Record<string, string> } }} */
	let { events, vandaag, resultaat } = $props();

	const fouten = $derived(resultaat?.fouten ?? {});
	const waarden = $derived(resultaat?.waarden ?? {});

	// Suggesties in het eventveld: eerst de events op de site, dan bekende festivals en locaties.
	const suggesties = $derived(new Set([...events.map((e) => e.naam), ...BEKENDE_NAMEN]));
</script>

{#if resultaat?.verzonden}
	<div class="melding goed" role="status">
		<strong>Bedankt, we hebben je aanbod ontvangen.</strong>
		We bekijken je tickets en nemen zo snel mogelijk contact met je op via het e-mailadres dat je hebt opgegeven.
	</div>
{:else}
	<form method="POST" action="?/verkopen#verkopen" use:enhance={verstuur} class="formulier" novalidate>
		<Honeypot />

		<Veld
			label="Voor welk event heb je tickets?"
			name="event_naam"
			list="bekende-events"
			placeholder="Bijv. Lowlands of Pinkpop"
			autocomplete="off"
			maxlength="200"
			value={waarden.event_naam}
			fout={fouten.event_naam}
		/>
		<datalist id="bekende-events">
			{#each suggesties as naam (naam)}<option value={naam}></option>{/each}
		</datalist>

		<div class="veld-rij">
			<Veld label="Datum van het event" name="datum" type="date" min={vandaag} value={waarden.datum} fout={fouten.datum} />
			<Veld
				label="Aantal tickets"
				name="aantal"
				type="number"
				inputmode="numeric"
				min="1"
				max="20"
				value={waarden.aantal ?? '1'}
				fout={fouten.aantal}
			/>
			<Veld
				label="Soort ticket"
				name="soort"
				optioneel
				maxlength="100"
				placeholder="Bijv. weekend, VIP"
				value={waarden.soort}
				fout={fouten.soort}
			/>
			<Veld
				label="Vraagprijs per ticket"
				name="vraagprijs"
				optioneel
				inputmode="decimal"
				placeholder="Bijv. € 75"
				value={waarden.vraagprijs}
				fout={fouten.vraagprijs}
			/>
		</div>

		<Veld label="Je naam" name="naam" autocomplete="name" maxlength="100" value={waarden.naam} fout={fouten.naam} />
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
		<Veld label="Opmerking" name="opmerking" optioneel fout={fouten.opmerking}>
			{#snippet children(attributen)}
				<textarea
					{...attributen}
					rows="3"
					maxlength="1000"
					placeholder="Bijv. waar je de tickets hebt gekocht en of ze op naam staan"
					value={waarden.opmerking ?? ''}
				></textarea>
			{/snippet}
		</Veld>

		<button type="submit" class="knop">Tickets aanbieden</button>
		<p class="klein zacht">
			Vrijblijvend: je zit nergens aan vast tot we samen een prijs afspreken. We gebruiken je gegevens alleen om op
			je aanbod te reageren. Zie de <a href="/privacy">privacyverklaring</a>.
		</p>
	</form>
{/if}
