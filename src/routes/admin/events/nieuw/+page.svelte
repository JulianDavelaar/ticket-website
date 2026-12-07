<!--
	Nieuw event in twee stappen:
	1. Naam, foto en prijs invullen → de AI maakt een concept (zie +page.server.js).
	2. Concept nakijken in het gewone eventformulier → "Zet online".
-->
<script>
	import { enhance } from '$app/forms';
	import EventFormulier from '#lib/admin/EventFormulier.svelte';
	import FotoKiezer from '#lib/admin/FotoKiezer.svelte';
	import TicketVelden from '#lib/admin/TicketVelden.svelte';
	import { STANDAARD_DAGEN, STANDAARD_SOORTEN, ZITTEND_SOORTEN } from '#lib/ticketgroepen.js';

	let { data, form } = $props();

	let bezig = $state(false);

	const controle = $derived(form?.stap === 'controle' || (data.handmatig && form?.stap !== 'invoer'));
	const invoer = $derived(form?.stap === 'invoer' ? form.invoer : { naam: '', afbeelding: '', prijs: '', aantal: '1', extra: '' });
	const fouten = $derived(form?.stap === 'invoer' ? form.fouten : {});

	const leegEvent = { naam: '', datum: '', plaats: '', locatie: '', slug: '', beschrijving: '', website: '', afbeelding: '', zittend: false, uitgelicht: false, seoTitel: '', seoBeschrijving: '' };
	const leegTicket = { dag: '', soort: 'Regular', inkoop: '', verkoop: '', aantal: '1' };

	const zekerheidTekst = {
		hoog: 'De AI is vrij zeker van datum en locatie.',
		middel: 'De AI is niet helemaal zeker: kijk datum en locatie even na.',
		laag: 'De AI is onzeker: controleer datum, plaats en zaal goed.'
	};
</script>

<svelte:head>
	<title>Nieuw event · Admin</title>
</svelte:head>

<p class="terug"><a href="/admin/events">← Alle events</a></p>

<h1>Nieuw event</h1>

{#if form?.melding}
	<p class="admin-melding fout" role="alert">{form.melding}</p>
{/if}

{#if !controle}
	<!-- ── Stap 1: naam, foto en prijs ── -->
	<p class="zacht ai-uitleg">
		Vul de naam, een foto en de prijs in. De AI zoekt de datum, plaats en zaal op en schrijft de beschrijving. Daarna kijk
		je alles na voordat het online gaat.
	</p>

	<form
		method="POST"
		action="?/maak"
		class="admin-formulier"
		use:enhance={() => {
			bezig = true;
			return async ({ update }) => {
				await update({ reset: false });
				bezig = false;
			};
		}}
	>
		<fieldset class="formulier-blok" disabled={bezig}>
			<legend>Event</legend>

			<label>
				<span>Naam van het event <span class="verplicht" aria-hidden="true">*</span></span>
				<input
					name="naam"
					value={invoer.naam}
					list="event-naam-suggesties"
					required
					maxlength="150"
					autocomplete="off"
					placeholder="bv. Lowlands 2027"
					aria-invalid={fouten.naam ? 'true' : undefined}
				/>
				<datalist id="event-naam-suggesties">
					{#each data.naamSuggesties as suggestie (suggestie)}<option value={suggestie}></option>{/each}
				</datalist>
				{#if fouten.naam}<small class="veldfout">{fouten.naam}</small>{/if}
			</label>

			<div class="ticket-rij">
				<label>
					<span>Prijs per ticket (€) <span class="verplicht" aria-hidden="true">*</span></span>
					<input
						name="prijs"
						value={invoer.prijs}
						inputmode="decimal"
						required
						placeholder="bv. 85"
						autocomplete="off"
						aria-invalid={fouten.prijs ? 'true' : undefined}
					/>
					{#if fouten.prijs}<small class="veldfout">{fouten.prijs}</small>{/if}
				</label>

				<label>
					<span>Aantal tickets</span>
					<input
						type="number"
						name="aantal"
						value={invoer.aantal}
						min="1"
						max="50"
						step="1"
						inputmode="numeric"
						aria-invalid={fouten.aantal ? 'true' : undefined}
					/>
					{#if fouten.aantal}<small class="veldfout">{fouten.aantal}</small>{/if}
				</label>
			</div>

			<label>
				<span>Extra info <small class="zacht">(optioneel)</small></span>
				<input
					name="extra"
					value={invoer.extra}
					maxlength="500"
					autocomplete="off"
					placeholder="bv. zaterdag, VIP, editie in Utrecht"
				/>
				<small class="zacht">Alleen nodig als de naam niet genoeg zegt, of voor de dag en soort van het ticket.</small>
			</label>

			<FotoKiezer
				waarde={invoer.afbeelding}
				legenda="Foto van het event"
				categorieen={['techno', 'festival', 'concert', 'hero']}
				geenTekst="Geen foto (kleurverloop met de naam)"
			/>
		</fieldset>

		{#if bezig}
			<p class="ai-wacht" role="status">De AI zoekt het event op en schrijft de listing. Dit duurt meestal 20 tot 60 seconden…</p>
		{:else}
			<button type="submit">Maak listing met AI</button>
		{/if}
	</form>

	<p class="zacht klein"><a href="?handmatig">Liever alles zelf invullen?</a></p>
{:else}
	<!-- ── Stap 2: nakijken en online zetten ── -->
	{#if form?.ai}
		<div class="admin-melding {form.ai.zekerheid === 'hoog' ? 'refund-ok' : 'waarschuwing'} ai-notitie" role="note">
			<strong>Concept van de AI.</strong>
			{zekerheidTekst[form.ai.zekerheid] ?? zekerheidTekst.laag}
			{#if form.ai.opmerkingen}<p>{form.ai.opmerkingen}</p>{/if}
		</div>
	{:else if !data.aiBeschikbaar}
		<p class="admin-melding waarschuwing" role="note">
			De AI staat nog niet aan (ANTHROPIC_API_KEY ontbreekt in Vercel). Je kunt het event wel zelf invullen.
		</p>
	{/if}

	<EventFormulier
		actie="?/opslaan"
		knoptekst="Zet online"
		nieuw
		minDatum={data.minDatum}
		naamSuggesties={data.naamSuggesties}
		bestaandeLocaties={data.bestaandeLocaties}
		waarden={form?.stap === 'controle' ? form.waarden : leegEvent}
		fouten={form?.stap === 'controle' ? form.fouten : {}}
	>
		{#snippet extra()}
			<fieldset class="formulier-blok">
				<legend>Tickets</legend>
				<div class="ticket-rij">
					<TicketVelden
						waarden={form?.stap === 'controle' ? form.ticketWaarden : leegTicket}
						fouten={form?.stap === 'controle' ? form.ticketFouten : {}}
						metAantal
					/>
				</div>
				<datalist id="dag-suggesties">
					{#each STANDAARD_DAGEN as dag (dag)}<option value={dag}></option>{/each}
				</datalist>
				<datalist id="soort-suggesties">
					{#each [...new Set([...STANDAARD_SOORTEN, ...ZITTEND_SOORTEN])] as soort (soort)}<option value={soort}></option>{/each}
				</datalist>
			</fieldset>
			{#if form?.ai}
				<input type="hidden" name="ai_zekerheid" value={form.ai.zekerheid} />
				<input type="hidden" name="ai_opmerkingen" value={form.ai.opmerkingen} />
			{/if}
		{/snippet}
	</EventFormulier>

	{#if data.aiBeschikbaar}
		<p class="zacht klein"><a href="/admin/events/nieuw" data-sveltekit-reload>Opnieuw beginnen met de AI</a></p>
	{/if}
{/if}
