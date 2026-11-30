<!--
	Formulier voor een event (nieuw en bewerken).
	Bij een nieuw event loopt de slug mee met de naam, totdat je de slug zelf aanpast.
	Zonder JavaScript werkt alles ook: een lege slug maakt de server uit de naam.
-->
<script>
	import { enhance } from '$app/forms';
	import { maakSlug } from '#lib/slug.js';

	/**
	 * @type {{
	 *   actie: string,
	 *   knoptekst: string,
	 *   nieuw?: boolean,
	 *   waarden: { naam: string, datum: string, locatie: string, slug: string },
	 *   fouten?: Record<string, string>,
	 *   minDatum?: string
	 * }}
	 */
	let { actie, knoptekst, nieuw = false, waarden, fouten = {}, minDatum } = $props();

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
		<input
			name="naam"
			bind:value={naam}
			oninput={naamGewijzigd}
			required
			maxlength="150"
			autocomplete="off"
			aria-invalid={fouten.naam ? 'true' : undefined}
		/>
		{#if fouten.naam}<small class="veldfout">{fouten.naam}</small>{/if}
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

	<button type="submit" disabled={bezig}>{bezig ? 'Bezig…' : knoptekst}</button>
</form>
