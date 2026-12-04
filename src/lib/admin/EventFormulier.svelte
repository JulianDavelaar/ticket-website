<!--
	Formulier voor een event (nieuw en bewerken).
	Bij een nieuw event loopt de slug mee met de naam, totdat je de slug zelf aanpast.
	Zonder JavaScript werkt alles ook: een lege slug maakt de server uit de naam.
-->
<script>
	import { enhance } from '$app/forms';
	import { maakSlug } from '#lib/slug.js';
	import FotoKiezer from '#lib/admin/FotoKiezer.svelte';

	/**
	 * @type {{
	 *   actie: string,
	 *   knoptekst: string,
	 *   nieuw?: boolean,
	 *   waarden: { naam: string, datum: string, locatie: string, slug: string, beschrijving?: string, website?: string, afbeelding?: string, zittend?: boolean },
	 *   fouten?: Record<string, string>,
	 *   minDatum?: string,
	 *   naamSuggesties?: string[]
	 * }}
	 */
	let { actie, knoptekst, nieuw = false, waarden, fouten = {}, minDatum, naamSuggesties = [] } = $props();

	// Lokale kopie van de velden; wordt bijgewerkt als de server andere waarden terugstuurt.
	let naam = $state('');
	let slug = $state('');
	let slugZelfAangepast = $state(false);
	let bezig = $state(false);

	$effect.pre(() => {
		naam = waarden.naam;
		slug = waarden.slug;
		slugZelfAangepast = !nieuw || (waarden.slug !== '' && waarden.slug !== maakSlug(waarden.naam));
	});

	function naamGewijzigd() {
		if (!slugZelfAangepast) slug = maakSlug(naam);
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
	<label>
		<span>Naam</span>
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
		{:else if nieuw}
			<small class="zacht">Kies uit de lijst of typ zelf een naam.</small>
		{/if}
	</label>

	<label>
		<span>Datum en tijd <small class="zacht">(Nederlandse tijd)</small></span>
		<input
			type="datetime-local"
			name="datum"
			value={waarden.datum}
			min={minDatum}
			required
			aria-invalid={fouten.datum ? 'true' : undefined}
		/>
		{#if fouten.datum}<small class="veldfout">{fouten.datum}</small>{/if}
	</label>

	<label>
		<span>Locatie</span>
		<input
			name="locatie"
			value={waarden.locatie}
			required
			maxlength="150"
			placeholder="bv. Ziggo Dome, Amsterdam"
			aria-invalid={fouten.locatie ? 'true' : undefined}
		/>
		{#if fouten.locatie}<small class="veldfout">{fouten.locatie}</small>{/if}
	</label>

	<label>
		<span>Slug <small class="zacht">(adres: /event/{slug || '…'})</small></span>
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

	<div class="breed">
		<FotoKiezer
			waarde={waarden.afbeelding ?? ''}
			legenda="Foto van het event"
			categorieen={['techno', 'festival', 'concert', 'hero']}
			geenTekst="Geen foto (kleurverloop met de naam)"
		/>
	</div>

	<button type="submit" disabled={bezig}>{bezig ? 'Bezig…' : knoptekst}</button>
</form>
