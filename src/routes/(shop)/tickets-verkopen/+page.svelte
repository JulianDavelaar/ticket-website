<script>
	import Seo from '#lib/Seo.svelte';
	import { enhance } from '$app/forms';
	import Honeypot from '#lib/Honeypot.svelte';
	import Strepen from '#lib/Strepen.svelte';
	import { BEKENDE_NAMEN } from '#lib/bekende-events.js';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';
	import { PLEKKEN, imgBron } from '#lib/afbeeldingen.js';

	let { data, form } = $props();

	const fout = (veld) => form?.fouten?.[veld];
	const waarde = (veld, standaard = '') => form?.waarden?.[veld] ?? standaard;
	// aria-attributen voor een veld met (mogelijk) een foutmelding
	const foutAttr = (veld) =>
		fout(veld) ? { 'aria-invalid': 'true', 'aria-describedby': `fout-${veld}` } : {};

	// Sfeerfoto: zie PLEKKEN.verkopen in src/lib/afbeeldingen.js
	const foto = PLEKKEN.verkopen;
	const fotoBron = foto ? imgBron(foto) : null;

	// Suggesties in het eventveld: eerst de events op de site, dan bekende festivals en locaties.
	const suggesties = $derived([...new Set([...data.eventNamen, ...BEKENDE_NAMEN])]);
</script>

<Seo
	titel="Tickets verkopen? Bied ze aan bij {w.handelsnaam}"
	omschrijving="Kun je niet meer naar een festival, concert of show? Bied je tickets vrijblijvend aan bij {w.handelsnaam}. Wij kopen ze in en nemen snel contact met je op."
/>

<div class="aanvragen verkopen">
	<div class="paginakop">
		<Strepen hoek="rechtsboven" class="strepen-klein" />
		<h1>Tickets aanbieden</h1>
		<p class="inleiding">
			Kun je toch niet naar je event? Wij kopen tickets in. Vertel ons welke tickets je hebt, dan doen we
			je vrijblijvend een voorstel.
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
			<strong>Bedankt, we hebben je aanbod ontvangen.</strong>
			We bekijken je tickets en nemen zo snel mogelijk contact met je op via het e-mailadres dat je hebt
			opgegeven.
		</div>
		<p><a href="/tickets">Bekijk intussen de tickets in onze winkel</a></p>
	{:else}
		<form method="POST" use:enhance class="formulier kaart-formulier" novalidate>
			<Honeypot />

			<div class="veld">
				<label for="event_naam">Voor welk event heb je tickets?</label>
				<input
					id="event_naam"
					name="event_naam"
					type="text"
					list="event-suggesties"
					placeholder="Bijv. Lowlands of Pinkpop"
					autocomplete="off"
					required
					maxlength="200"
					value={waarde('event_naam')}
					{...foutAttr('event_naam')}
				/>
				<datalist id="event-suggesties">
					{#each suggesties as naam (naam)}<option value={naam}></option>{/each}
				</datalist>
				{#if fout('event_naam')}<p class="veld-fout" id="fout-event_naam">{fout('event_naam')}</p>{/if}
			</div>

			<div class="veld-rij">
				<div class="veld">
					<label for="datum">Datum van het event</label>
					<input
						id="datum"
						name="datum"
						type="date"
						required
						min={data.vandaag}
						value={waarde('datum')}
						{...foutAttr('datum')}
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
						value={waarde('aantal', '1')}
						{...foutAttr('aantal')}
					/>
					{#if fout('aantal')}<p class="veld-fout" id="fout-aantal">{fout('aantal')}</p>{/if}
				</div>
			</div>

			<div class="veld-rij">
				<div class="veld">
					<label for="soort">Soort ticket <span class="optioneel">(optioneel)</span></label>
					<input
						id="soort"
						name="soort"
						type="text"
						maxlength="100"
						placeholder="Bijv. weekend, zaterdag, VIP"
						value={waarde('soort')}
						{...foutAttr('soort')}
					/>
					{#if fout('soort')}<p class="veld-fout" id="fout-soort">{fout('soort')}</p>{/if}
				</div>

				<div class="veld">
					<label for="vraagprijs">Vraagprijs per ticket <span class="optioneel">(optioneel)</span></label>
					<input
						id="vraagprijs"
						name="vraagprijs"
						type="text"
						inputmode="decimal"
						placeholder="Bijv. € 75"
						value={waarde('vraagprijs')}
						{...foutAttr('vraagprijs')}
					/>
					{#if fout('vraagprijs')}<p class="veld-fout" id="fout-vraagprijs">{fout('vraagprijs')}</p>{/if}
				</div>
			</div>

			<div class="veld">
				<label for="naam">Je naam</label>
				<input
					id="naam"
					name="naam"
					type="text"
					placeholder="Bijv. Sanne de Vries"
					autocomplete="name"
					required
					maxlength="100"
					value={waarde('naam')}
					{...foutAttr('naam')}
				/>
				{#if fout('naam')}<p class="veld-fout" id="fout-naam">{fout('naam')}</p>{/if}
			</div>

			<div class="veld-rij">
				<div class="veld">
					<label for="email">E-mailadres</label>
					<input
						id="email"
						name="email"
						type="email"
						placeholder="naam@voorbeeld.nl"
						autocomplete="email"
						required
						value={waarde('email')}
						{...foutAttr('email')}
					/>
					{#if fout('email')}<p class="veld-fout" id="fout-email">{fout('email')}</p>{/if}
				</div>

				<div class="veld">
					<label for="telefoon">Telefoon <span class="optioneel">(optioneel)</span></label>
					<input
						id="telefoon"
						name="telefoon"
						type="tel"
						placeholder="06 12345678"
						autocomplete="tel"
						value={waarde('telefoon')}
						{...foutAttr('telefoon')}
					/>
					{#if fout('telefoon')}<p class="veld-fout" id="fout-telefoon">{fout('telefoon')}</p>{/if}
				</div>
			</div>

			<div class="veld">
				<label for="opmerking">Opmerking <span class="optioneel">(optioneel)</span></label>
				<textarea
					id="opmerking"
					name="opmerking"
					rows="3"
					maxlength="1000"
					placeholder="Bijv. via welk platform je de tickets hebt gekocht, of ze op naam staan"
					{...foutAttr('opmerking')}>{waarde('opmerking')}</textarea
				>
				{#if fout('opmerking')}<p class="veld-fout" id="fout-opmerking">{fout('opmerking')}</p>{/if}
			</div>

			<button type="submit" class="knop">Tickets aanbieden</button>
			<p class="klein zacht">
				Vrijblijvend: je zit nergens aan vast tot we samen een prijs afspreken. We gebruiken je gegevens
				alleen om op je aanbod te reageren. Zie de <a href="/privacy">privacyverklaring</a>.
			</p>
		</form>
	{/if}
</div>
