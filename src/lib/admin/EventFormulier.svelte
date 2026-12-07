<!--
	Formulier voor een event (nieuw en bewerken).
	Bij een nieuw event loopt de slug mee met de naam, totdat je de slug zelf aanpast.
	Zonder JavaScript werkt alles ook: een lege slug maakt de server uit de naam.
-->
<script>
	import { enhance } from '$app/forms';
	import { maakSlug } from '#lib/slug.js';
	import FotoKiezer from '#lib/admin/FotoKiezer.svelte';
	import Autocomplete from '#lib/components/Autocomplete.svelte';
	import { zoekPlaatsen, zoekLocaties, geldigePlaats, alleLocaties } from '#lib/locatie.js';

	/**
	 * @type {{
	 *   actie: string,
	 *   knoptekst: string,
	 *   nieuw?: boolean,
	 *   waarden: { naam: string, datum: string, plaats: string, locatie: string, slug: string, beschrijving?: string, website?: string, afbeelding?: string, zittend?: boolean, uitgelicht?: boolean, seoTitel?: string, seoBeschrijving?: string },
	 *   fouten?: Record<string, string>,
	 *   minDatum?: string,
	 *   naamSuggesties?: string[],
	 *   bestaandeLocaties?: { locatie: string, plaats: string }[],
	 *   extra?: import('svelte').Snippet
	 * }}
	 * extra: extra velden onderaan het formulier, vóór de knop (bv. tickets bij een nieuw event)
	 */
	let { actie, knoptekst, nieuw = false, waarden, fouten = {}, minDatum, naamSuggesties = [], bestaandeLocaties = [], extra } = $props();

	let seoTitel = $state('');
	let seoBeschrijving = $state('');

	// Lokale kopie van de velden; wordt bijgewerkt als de server andere waarden terugstuurt.
	let naam = $state('');
	let slug = $state('');
	let plaats = $state('');
	let locatie = $state('');
	let slugZelfAangepast = $state(false);
	let bezig = $state(false);
	// Foutmelding bij "Plaats" die de browser zelf geeft (bij het verlaten van het veld)
	let plaatsFoutHier = $state('');

	$effect.pre(() => {
		naam = waarden.naam;
		slug = waarden.slug;
		plaats = waarden.plaats ?? '';
		locatie = waarden.locatie ?? '';
		seoTitel = waarden.seoTitel ?? '';
		seoBeschrijving = waarden.seoBeschrijving ?? '';
		plaatsFoutHier = '';
		slugZelfAangepast = !nieuw || (waarden.slug !== '' && waarden.slug !== maakSlug(waarden.naam));
	});

	// Bekende zalen (src/lib/data/bekende-locaties.js) + zalen die al bij events zijn ingevuld
	const locaties = $derived(alleLocaties(bestaandeLocaties));

	// Oud event van vóór de splitsing: plaats nog leeg, alles staat nog in "locatie"
	const plaatsNogLeeg = $derived(!nieuw && !waarden.plaats && !!waarden.locatie);

	const plaatsFout = $derived(plaatsFoutHier || fouten.plaats || '');

	function naamGewijzigd() {
		if (!slugZelfAangepast) slug = maakSlug(naam);
	}

	function controleerPlaats() {
		if (!plaats.trim()) {
			plaatsFoutHier = '';
			return;
		}
		const geldig = geldigePlaats(plaats);
		if (geldig) {
			plaats = geldig; // bv. "den bosch" → "'s-Hertogenbosch"
			plaatsFoutHier = '';
		} else {
			plaatsFoutHier = 'Kies een plaats uit de lijst.';
		}
	}

	/** Bekende zaal gekozen: plaats meteen invullen. */
	function zaalGekozen(suggestie) {
		if (suggestie.plaats) {
			plaats = suggestie.plaats;
			plaatsFoutHier = '';
		}
	}
</script>

<form
	method="POST"
	action={actie}
	class="admin-formulier"
	use:enhance={() => {
		bezig = true;
		return async ({ update }) => {
			await update({ reset: false });
			bezig = false;
		};
	}}
>
	<p class="zacht klein formulier-uitleg">Velden met <span class="verplicht">*</span> zijn verplicht.</p>

	<fieldset class="formulier-blok">
		<legend>Event</legend>

		<label>
			<span>Naam <span class="verplicht" aria-hidden="true">*</span></span>
			<!-- Suggesties: bekende festivals/locaties (src/lib/bekende-events.js) + bestaande events.
			     Staat het er niet tussen? Gewoon typen. -->
			<input
				name="naam"
				bind:value={naam}
				oninput={naamGewijzigd}
				list="event-naam-suggesties"
				required
				maxlength="150"
				autocomplete="off"
				aria-invalid={fouten.naam ? 'true' : undefined}
			/>
			<datalist id="event-naam-suggesties">
				{#each naamSuggesties as suggestie (suggestie)}<option value={suggestie}></option>{/each}
			</datalist>
			{#if fouten.naam}
				<small class="veldfout">{fouten.naam}</small>
			{:else}
				<small class="zacht">Kies uit de lijst of typ zelf een naam, bv. "Lowlands 2027".</small>
			{/if}
		</label>

		<label>
			<span>Datum en begintijd <span class="verplicht" aria-hidden="true">*</span></span>
			<input
				type="datetime-local"
				name="datum"
				value={waarden.datum}
				min={minDatum}
				required
				aria-invalid={fouten.datum ? 'true' : undefined}
			/>
			{#if fouten.datum}
				<small class="veldfout">{fouten.datum}</small>
			{:else}
				<small class="zacht">In Nederlandse tijd. Meerdaags event? Kies de eerste dag.</small>
			{/if}
		</label>
	</fieldset>

	<fieldset class="formulier-blok">
		<legend>Locatie</legend>

		{#if plaatsNogLeeg}
			<p class="admin-melding waarschuwing formulier-let-op" role="note">
				Dit event heeft nog geen plaats. Kies hieronder de plaats en laat bij "Locatie / zaal" alleen de naam
				van de zaal staan.
			</p>
		{/if}

		<div class="veld">
			<label for="plaats">Plaats <span class="verplicht" aria-hidden="true">*</span></label>
			<Autocomplete
				id="plaats"
				name="plaats"
				bind:waarde={plaats}
				zoek={zoekPlaatsen}
				onkies={() => (plaatsFoutHier = '')}
				oninput={() => (plaatsFoutHier = '')}
				onblur={controleerPlaats}
				required
				maxlength={100}
				placeholder="bv. Amsterdam"
				ongeldig={!!plaatsFout}
				beschrijving="plaats-hint"
				lijstLabel="Plaatsen"
				geenTreffersTekst="Geen plaats gevonden. Controleer de spelling."
			/>
			{#if plaatsFout}
				<small id="plaats-hint" class="veldfout">{plaatsFout}</small>
			{:else}
				<small id="plaats-hint" class="zacht">Typ de eerste letters van de plaats en kies hem uit de lijst.</small>
			{/if}
		</div>

		<div class="veld">
			<label for="locatie">Locatie / zaal <small class="zacht">(optioneel)</small></label>
			<Autocomplete
				id="locatie"
				name="locatie"
				bind:waarde={locatie}
				zoek={(tekst) => zoekLocaties(tekst, locaties)}
				onkies={zaalGekozen}
				maxlength={150}
				placeholder="bv. Ziggo Dome"
				ongeldig={!!fouten.locatie}
				beschrijving="locatie-hint"
				lijstLabel="Bekende locaties"
				geenTreffersTekst="Geen bekende locatie gevonden. Je kunt de naam gewoon zelf typen."
			/>
			{#if fouten.locatie}
				<small id="locatie-hint" class="veldfout">{fouten.locatie}</small>
			{:else}
				<small id="locatie-hint" class="zacht">
					Kies je een bekende zaal, dan wordt de plaats vanzelf ingevuld. Staat hij er niet tussen? Typ hem zelf.
				</small>
			{/if}
		</div>
	</fieldset>

	<fieldset class="formulier-blok">
		<legend>Op de site</legend>

		<label>
			<span>Webadres (slug) <small class="zacht">/event/{slug || '…'}</small></span>
			<input
				name="slug"
				bind:value={slug}
				oninput={() => (slugZelfAangepast = true)}
				maxlength="80"
				autocapitalize="none"
				autocomplete="off"
				spellcheck="false"
				placeholder={nieuw ? 'leeg = automatisch uit de naam' : ''}
				aria-invalid={fouten.slug ? 'true' : undefined}
			/>
			{#if fouten.slug}
				<small class="veldfout">{fouten.slug}</small>
			{:else if !nieuw}
				<small class="zacht">Pas je de slug aan, dan werken oude links naar dit event niet meer.</small>
			{:else}
				<small class="zacht">Kleine letters, cijfers en streepjes. Bestaat hij al, dan komt er -2 achter.</small>
			{/if}
		</label>

		<!-- Zittend: alleen dan stelt "Tickets toevoegen" soorten met rij/stoel voor -->
		<label class="breed vinkje-regel">
			<input type="checkbox" name="zittend" value="ja" checked={waarden.zittend ?? false} />
			<span>
				Zittend event <small class="zacht">(theater of zaal met stoelen: dan kun je rij en stoel kiezen bij de tickets)</small>
			</span>
		</label>

		<!-- Uitgelicht: staat op /tickets bovenaan, vóór de automatisch gekozen events -->
		<label class="breed vinkje-regel">
			<input type="checkbox" name="uitgelicht" value="ja" checked={waarden.uitgelicht ?? false} />
			<span>
				Uitgelicht <small class="zacht">(bovenaan op de ticketpagina, zolang er tickets beschikbaar zijn)</small>
			</span>
		</label>

		<label class="breed">
			<span>Beschrijving <small class="zacht">(optioneel, op de eventpagina)</small></span>
			<textarea
				name="beschrijving"
				rows="5"
				maxlength="2000"
				placeholder="Een korte, enthousiaste tekst in je eigen woorden. Lege regel = nieuwe alinea."
				aria-invalid={fouten.beschrijving ? 'true' : undefined}>{waarden.beschrijving ?? ''}</textarea
			>
			{#if fouten.beschrijving}
				<small class="veldfout">{fouten.beschrijving}</small>
			{:else}
				<small class="zacht">Schrijf zelf; neem geen tekst over van de site van de organisator.</small>
			{/if}
		</label>

		<label class="breed">
			<span>Officiële website <small class="zacht">(optioneel)</small></span>
			<input
				name="website"
				type="url"
				inputmode="url"
				value={waarden.website ?? ''}
				maxlength="500"
				autocapitalize="none"
				spellcheck="false"
				placeholder="https://www.voorbeeld.nl"
				aria-invalid={fouten.website ? 'true' : undefined}
			/>
			{#if fouten.website}
				<small class="veldfout">{fouten.website}</small>
			{:else}
				<small class="zacht">Verschijnt als "Meer info op de officiële site".</small>
			{/if}
		</label>

		<details class="breed seo-blok" open={!!(fouten.seoTitel || fouten.seoBeschrijving) || undefined}>
			<summary>Google (SEO) <small class="zacht">(optioneel)</small></summary>
			<label>
				<span>Titel in Google <small class="zacht">{seoTitel.length}/60</small></span>
				<input
					name="seo_titel"
					bind:value={seoTitel}
					maxlength="70"
					placeholder="leeg = automatisch: naam van het event"
					aria-invalid={fouten.seoTitel ? 'true' : undefined}
				/>
				{#if fouten.seoTitel}<small class="veldfout">{fouten.seoTitel}</small>{/if}
			</label>
			<label>
				<span>Omschrijving in Google <small class="zacht">{seoBeschrijving.length}/155</small></span>
				<textarea
					name="seo_beschrijving"
					rows="3"
					bind:value={seoBeschrijving}
					maxlength="160"
					placeholder="leeg = automatisch: begin van de beschrijving"
					aria-invalid={fouten.seoBeschrijving ? 'true' : undefined}
				></textarea>
				{#if fouten.seoBeschrijving}
					<small class="veldfout">{fouten.seoBeschrijving}</small>
				{:else}
					<small class="zacht">Het grijze tekstje onder de titel in Google.</small>
				{/if}
			</label>
		</details>

		<div class="breed">
			<FotoKiezer
				waarde={waarden.afbeelding ?? ''}
				legenda="Foto van het event"
				categorieen={['techno', 'festival', 'concert', 'hero']}
				geenTekst="Geen foto (kleurverloop met de naam)"
			/>
		</div>
	</fieldset>

	{@render extra?.()}

	<button type="submit" disabled={bezig}>{bezig ? 'Bezig…' : knoptekst}</button>
</form>
