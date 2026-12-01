<script>
	import { enhance } from '$app/forms';
	import Honeypot from '#lib/Honeypot.svelte';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data, form } = $props();

	const fout = (veld) => form?.fouten?.[veld];
	const waarde = (veld, standaard = '') => form?.waarden?.[veld] ?? standaard;
</script>

<svelte:head>
	<title>Tickets aanvragen · {w.handelsnaam}</title>
</svelte:head>

<article class="smalle-pagina">
	<h1>Tickets aanvragen</h1>

	{#if data.verzonden}
		<div class="melding goed" role="status">
			<strong>Bedankt, je aanvraag is binnen.</strong>
			We kijken of we tickets kunnen regelen en nemen contact met je op via het e-mailadres dat je
			hebt opgegeven.
		</div>
		<p><a href="/tickets">Bekijk intussen de beschikbare tickets</a></p>
	{:else}
		<p class="inleiding">
			Staat het event dat je zoekt er niet tussen? Laat het ons weten, dan kijken we of we tickets
			kunnen regelen. Een aanvraag is vrijblijvend.
		</p>

		<form method="POST" use:enhance class="formulier" novalidate>
			<Honeypot />

			<div class="veld">
				<label for="event_naam">Event</label>
				<input
					id="event_naam"
					name="event_naam"
					type="text"
					required
					maxlength="200"
					value={waarde('event_naam')}
					aria-invalid={fout('event_naam') ? 'true' : undefined}
					aria-describedby={fout('event_naam') ? 'fout-event_naam' : undefined}
				/>
				{#if fout('event_naam')}<p class="veld-fout" id="fout-event_naam">{fout('event_naam')}</p>{/if}
			</div>

			<div class="veld-rij">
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
</article>
