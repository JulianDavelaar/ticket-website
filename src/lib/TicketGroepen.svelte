<!--
	Tickets van één event, gegroepeerd per dag en soort, met prijs en koopknop.
	Gebruikt op de eventpagina (met foto's) en op /tickets (compact).
	De knop stuurt event + dag + soort + prijs; de server kiest zelf een vrij ticket.
-->
<script>
	import { enhance } from '$app/forms';
	import { formatEuro } from '#lib/format.js';
	import EventBeeld from '#lib/EventBeeld.svelte';

	/**
	 * @type {{
	 *   event: { id: string, naam: string, slug: string, afbeelding: string | null },
	 *   dagen: ReturnType<typeof import('#lib/ticketgroepen.js').groepeerTickets>,
	 *   kopNiveau?: 3 | 4,
	 *   compact?: boolean
	 * }}
	 */
	let { event, dagen, kopNiveau = 3, compact = false } = $props();

	let bezig = $state('');
</script>

{#each dagen as groep (groep.dag ?? '')}
	<section class="ticketdag">
		{#if groep.dag && (dagen.length > 1 || !compact)}
			<svelte:element this={`h${kopNiveau}`} class="ticketdag-kop">{groep.dag}</svelte:element>
		{/if}

		<ul class="ticketsoorten" class:compact>
			{#each groep.soorten as soort (soort.sleutel)}
				{@const vrij = soort.aantal - soort.inWinkelwagen}
				<li class="ticketsoort">
					{#if !compact}
						<div class="ticketsoort-beeld">
							<EventBeeld
								afbeelding={soort.afbeelding}
								reserve={event.afbeelding}
								soort="tickettype"
								naam={event.naam}
								slug={event.slug}
								toonNaam={false}
								sizes="96px"
							/>
						</div>
					{/if}

					<div class="ticketsoort-info">
						<strong class="ticketsoort-naam">{soort.soort}</strong>
						<span class="zacht klein">
							{#if soort.aantal <= 3}
								Nog {soort.aantal} beschikbaar
							{:else}
								{soort.aantal} beschikbaar
							{/if}
						</span>
						{#if soort.inWinkelwagen > 0}
							<a href="/winkelwagen" class="in-winkelwagen klein">✓ {soort.inWinkelwagen} in je winkelwagen</a>
						{/if}
					</div>

					<span class="prijs">{formatEuro(soort.prijsCent)}</span>

					{#if vrij > 0}
						<form
							method="POST"
							action="?/toevoegen"
							use:enhance={() => {
								bezig = soort.sleutel;
								return async ({ update }) => {
									await update();
									bezig = '';
								};
							}}
						>
							<input type="hidden" name="event_id" value={event.id} />
							<input type="hidden" name="dag" value={soort.dag ?? ''} />
							<input type="hidden" name="soort" value={soort.soort} />
							<input type="hidden" name="prijs" value={soort.prijsCent} />
							<button type="submit" class="knop" disabled={bezig === soort.sleutel}>
								{soort.inWinkelwagen > 0 ? 'Nog één' : 'In winkelwagen'}<span class="visueel-verborgen"
									>: {event.naam}, {soort.dag ? `${soort.dag}, ` : ''}{soort.soort}</span
								>
							</button>
						</form>
					{/if}
				</li>
			{/each}
		</ul>
	</section>
{/each}
