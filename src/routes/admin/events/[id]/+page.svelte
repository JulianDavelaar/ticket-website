<script>
	import { enhance } from '$app/forms';
	import { formatDatum } from '#lib/format.js';
	import EventFormulier from '#lib/admin/EventFormulier.svelte';
	import BevestigKnop from '#lib/admin/BevestigKnop.svelte';
	import TicketKaart from '#lib/admin/TicketKaart.svelte';
	import TicketVelden from '#lib/admin/TicketVelden.svelte';
	import FotoKiezer from '#lib/admin/FotoKiezer.svelte';

	let { data, form } = $props();

	const LEEG_TICKET = { dag: '', soort: '', inkoop: '', verkoop: '', aantal: '1' };
	let toevoegenBezig = $state(false);
	let eventOpen = $state(false);

	$effect.pre(() => {
		// Fouten in het eventformulier: blok openhouden zodat je ze ziet.
		if (form?.actie === 'event' && form.fouten) eventOpen = true;
	});

	const melding = (actie) => (form?.actie === actie ? form : null);
</script>

<svelte:head>
	<title>{data.event.naam} · Admin</title>
</svelte:head>

<p class="terug"><a href="/admin/events">← Alle events</a></p>

<h1>
	{data.event.naam}
	{#if data.event.verborgen}<span class="status status-verborgen">verborgen</span>{/if}
</h1>
<p class="zacht">
	{formatDatum(data.event.datum)}
	{#if data.event.voorbij}· <strong>voorbij</strong>{/if}
	{#if !data.event.verborgen && !data.event.voorbij}
		· <a href="/event/{data.event.slug}" target="_blank" rel="noopener">bekijk in de winkel ↗</a>
	{/if}
</p>

{#if data.ticketsMislukt}
	<p class="admin-melding fout" role="alert">Het event staat online, maar de tickets konden niet worden opgeslagen. Voeg ze hieronder opnieuw toe.</p>
{:else if data.nieuw && data.tickets.length > 0}
	<p class="admin-melding refund-ok" role="status">Event en tickets staan online. Hieronder kun je nog iets aanpassen.</p>
{:else if data.nieuw}
	<p class="admin-melding refund-ok" role="status">Event aangemaakt. Voeg hieronder de tickets toe.</p>
{/if}

{#each ['zichtbaarheid', 'verwijderen'] as actie (actie)}
	{#if melding(actie)?.ok}
		<p class="admin-melding refund-ok" role="status">{melding(actie).ok}</p>
	{:else if melding(actie)?.melding}
		<p class="admin-melding fout" role="alert">{melding(actie).melding}</p>
	{/if}
{/each}

<dl class="totalen">
	<div><dt>Beschikbaar</dt><dd>{data.aantallen.beschikbaar}</dd></div>
	<div><dt>Gereserveerd</dt><dd>{data.aantallen.gereserveerd}</dd></div>
	<div><dt>Verkocht</dt><dd>{data.aantallen.verkocht}</dd></div>
	<div><dt>Vervallen</dt><dd>{data.aantallen.vervallen}</dd></div>
</dl>

<!-- Tickets toevoegen: het meest gebruikt, dus bovenaan -->
<section class="kader">
	<h2>Tickets toevoegen</h2>
	{#if data.event.voorbij}
		<p class="zacht">Dit event is al geweest; je kunt geen tickets meer toevoegen.</p>
	{:else}
		{#if melding('toevoegen')?.melding}
			<p class="admin-melding fout" role="alert">{melding('toevoegen').melding}</p>
		{:else if melding('toevoegen')?.ok}
			<p class="admin-melding refund-ok" role="status">{melding('toevoegen').ok}</p>
		{/if}
		<form
			method="POST"
			action="?/ticketsToevoegen"
			class="admin-formulier ticketvelden"
			use:enhance={() => {
				toevoegenBezig = true;
				return async ({ update }) => {
					await update({ reset: false });
					toevoegenBezig = false;
				};
			}}
		>
			<TicketVelden
				metAantal
				waarden={melding('toevoegen')?.waarden ?? LEEG_TICKET}
				fouten={melding('toevoegen')?.fouten}
			/>
			<button type="submit" class="breed" disabled={toevoegenBezig}>
				{toevoegenBezig ? 'Bezig…' : 'Toevoegen'}
			</button>
		</form>
		<p class="zacht klein">
				Kies een dag en soort uit de lijst of typ een nieuwe. Bij aantal 3 komen er 3 losse tickets met dezelfde
				gegevens.
			</p>
			<p class="zacht klein">
				{#if data.event.zittend}
					Zittend event: de suggesties zijn zitplaatsen (rij, stoel, balkon).
				{:else}
					Staand event of festival: de suggesties zijn Regular, Early Entrance, VIP en Camping. Stoelen nodig? Vink
					<strong>Zittend event</strong> aan onder "Event bewerken".
				{/if}
			</p>
	{/if}
</section>

<!-- Foto per soort: verschijnt op de eventpagina naast de prijs -->
{#if data.fotoGroepen.length > 0}
	<section class="kader">
		<details class="inklapbaar">
			<summary>Foto per soort</summary>
			<p class="zacht klein">
				Geen foto gekozen? Dan staat de foto van het event erbij.
			</p>
			{#if melding('foto')?.melding}
				<p class="admin-melding fout" role="alert">{melding('foto').melding}</p>
			{/if}
			{#each data.fotoGroepen as groep (groep.dag + '|' + groep.soort)}
				<form method="POST" action="?/soortFoto" class="soortfoto" use:enhance={() => async ({ update }) => update({ reset: false })}>
					<input type="hidden" name="dag" value={groep.dag} />
					<input type="hidden" name="soort" value={groep.soort} />
					<FotoKiezer
						naam="afbeelding"
						waarde={groep.afbeelding}
						legenda={`${groep.label} (${groep.aantal} ${groep.aantal === 1 ? 'ticket' : 'tickets'})`}
						categorieen={['tickettype', 'concert', 'festival', 'techno']}
						geenTekst="Foto van het event"
					/>
					<button type="submit">Foto opslaan<span class="visueel-verborgen">: {groep.label}</span></button>
					{#if melding('foto')?.ok && form.sleutel === groep.dag + '|' + groep.soort}
						<p class="admin-melding refund-ok" role="status">{form.ok}</p>
					{/if}
				</form>
			{/each}
		</details>
	</section>
{/if}

<!-- Suggesties voor dag en soort (gebruikt door alle ticketformulieren op deze pagina) -->
<datalist id="dag-suggesties">
	{#each data.suggesties.dagen as dag (dag)}<option value={dag}></option>{/each}
</datalist>
<datalist id="soort-suggesties">
	{#each data.suggesties.soorten as soort (soort)}<option value={soort}></option>{/each}
</datalist>

<!-- Ticketlijst -->
<section>
	<h2>Tickets <span class="teller">{data.tickets.length}</span></h2>
	{#if data.tickets.length === 0}
		<p class="leeg">Nog geen tickets.</p>
	{:else}
		<ul class="ticketkaarten">
			{#each data.tickets as ticket (ticket.id)}
				<TicketKaart {ticket} {form} />
			{/each}
		</ul>
	{/if}
</section>

<!-- Event zelf -->
<section class="kader">
	<details class="inklapbaar" bind:open={eventOpen}>
		<summary>Event bewerken</summary>
		{#if melding('event')?.melding}
			<p class="admin-melding fout" role="alert">{melding('event').melding}</p>
		{:else if melding('event')?.ok}
			<p class="admin-melding refund-ok" role="status">{melding('event').ok}</p>
		{/if}
		<EventFormulier
			actie="?/opslaan"
			knoptekst="Opslaan"
			waarden={melding('event')?.waarden ?? data.formWaarden}
			naamSuggesties={data.naamSuggesties}
			bestaandeLocaties={data.bestaandeLocaties}
			fouten={melding('event')?.fouten}
		/>
	</details>
	{#if melding('event')?.ok && !eventOpen}
		<p class="admin-melding refund-ok" role="status">{melding('event').ok}</p>
	{/if}
</section>

<section class="kader gevaarzone">
	<h2>Zichtbaarheid en verwijderen</h2>

	{#if data.event.verborgen}
		<p>Dit event is <strong>verborgen</strong>: het staat niet in de winkel en niemand kan er tickets voor kopen.</p>
		<form method="POST" action="?/tonen" use:enhance>
			<button type="submit">Weer tonen in de winkel</button>
		</form>
	{:else}
		<p class="zacht klein">
			Verbergen haalt het event uit de winkel. Orders en tickets blijven bewaard; je kunt het later weer tonen.
		</p>
		<BevestigKnop
			actie="?/verbergen"
			label="Event verbergen"
			vraag="Het event verdwijnt uit de winkel. Tickets in iemands winkelwagen kunnen niet meer worden afgerekend."
			bevestig="Ja, verberg dit event"
		/>
	{/if}

	{#if data.verwijderbaar}
		<BevestigKnop
			actie="?/verwijderen"
			label="Event verwijderen"
			vraag={`Het event en al zijn ${data.tickets.length} ticket(s) worden definitief verwijderd. Dit kan niet ongedaan worden gemaakt.`}
			bevestig="Ja, verwijder definitief"
		/>
	{:else}
		<p class="zacht klein">
			Verwijderen kan niet: er zitten (of zaten) tickets van dit event in een order. Verberg het event in plaats
			daarvan.
		</p>
	{/if}
</section>
