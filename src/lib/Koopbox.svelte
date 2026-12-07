<!--
	Koopbox op de eventpagina: ticket kiezen, aantal, totaal en "Koop nu".

	Alles wat hier over drukte of schaarste staat, is ECHT (ACM: nep-urgentie is
	misleidend en verboden). Daarom:
	- "X mensen bekijken dit nu": echte teller (src/routes/api/kijkers, fase15.sql),
	  alleen bij 2 of meer.
	- "X verkocht deze week": echte verkopen (verkocht_sinds), alleen bij 3 of meer.
	- "X mensen zoeken tickets": echte aanvragen via /aanvragen (30 dagen), bij 2 of meer.
	- "Nog maar X": echte voorraad.
	Geen afteltimers of getallen die niet uit de database komen.

	Zonder JavaScript werkt alles ook: keuzerondjes + getal + gewone knoppen.
-->
<script>
	import { enhance } from '$app/forms';
	import { onMount } from 'svelte';
	import { formatEuro } from '#lib/format.js';
	import { BEDRIJFSGEGEVENS as w, whatsappLink } from '#lib/bedrijfsgegevens.js';

	/**
	 * @type {{
	 *   event: { id: string, naam: string },
	 *   dagen: ReturnType<typeof import('#lib/ticketgroepen.js').groepeerTickets>,
	 *   vraag: { verkochtWeek: number, zoekers: number },
	 *   maxPerKeer: number,
	 *   melding?: string,
	 *   toegevoegd?: boolean,
	 *   kijkers?: number | null
	 * }}
	 */
	let { event, dagen, vraag, maxPerKeer, melding = '', toegevoegd = false, kijkers = $bindable(null) } = $props();

	const soorten = $derived(dagen.flatMap((d) => d.soorten).filter((s) => s.aantal - s.inWinkelwagen > 0));
	const meerdereDagen = $derived(dagen.filter((d) => d.dag).length > 1);

	let gekozen = $state('');
	let aantal = $state(1);
	let bezig = $state('');

	// Standaard: het goedkoopste ticket dat nog vrij is
	$effect.pre(() => {
		if (!soorten.some((s) => s.sleutel === gekozen)) gekozen = soorten[0]?.sleutel ?? '';
	});

	const keuze = $derived(soorten.find((s) => s.sleutel === gekozen));
	const maxAantal = $derived(Math.max(1, Math.min(keuze ? keuze.aantal - keuze.inWinkelwagen : 1, maxPerKeer, 10)));
	$effect.pre(() => {
		if (aantal > maxAantal) aantal = maxAantal;
		if (aantal < 1) aantal = 1;
	});
	const totaal = $derived(keuze ? keuze.prijsCent * aantal : 0);
	const vanaf = $derived(Math.min(...soorten.map((s) => s.prijsCent)));

	const whatsapp = $derived(whatsappLink(`Hoi, ik heb een vraag over tickets voor ${event.naam}`));

	// ── Echte live-teller: elke 30 seconden melden, alleen als de pagina zichtbaar is ──
	onMount(() => {
		let stop = false;
		async function meld() {
			if (document.visibilityState !== 'visible') return;
			try {
				const antwoord = await fetch('/api/kijkers', {
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body: JSON.stringify({ event_id: event.id })
				});
				const { nu } = await antwoord.json();
				if (!stop) kijkers = typeof nu === 'number' ? nu : null;
			} catch {
				// Geen teller dan
			}
		}
		meld();
		const timer = setInterval(meld, 30_000);
		document.addEventListener('visibilitychange', meld);
		return () => {
			stop = true;
			clearInterval(timer);
			document.removeEventListener('visibilitychange', meld);
		};
	});

	function label(s) {
		return meerdereDagen && s.dag ? `${s.dag} · ${s.soort}` : s.dag ? `${s.soort} (${s.dag})` : s.soort;
	}
</script>

<div class="koopbox" id="kopen">
	{#if soorten.length === 0}
		<p class="koopbox-vanaf"><strong>Op dit moment geen tickets</strong></p>
		<p class="zacht">We regelen vaak nog tickets via via. Laat weten wat je zoekt, dan nemen we contact op.</p>
		{#if vraag.zoekers >= 2}
			<p class="vraag-regel"><span aria-hidden="true">🙋</span> {vraag.zoekers} mensen zoeken ook tickets voor dit event</p>
		{/if}
		<a href="/aanvragen" class="knop knop-kopen knop-breed">Zet me op de lijst</a>
	{:else}
		<div class="koopbox-kop">
			<p class="koopbox-vanaf">
				<span class="zacht">vanaf</span>
				<strong>{formatEuro(vanaf)}</strong>
			</p>
		</div>

		<!-- Echte vraag (zie uitleg bovenaan dit bestand) -->
		{#if (kijkers ?? 0) >= 2 || vraag.verkochtWeek >= 3 || vraag.zoekers >= 2}
			<ul class="vraag" aria-label="Drukte bij dit event">
				{#if (kijkers ?? 0) >= 2}
					<li class="vraag-regel live"><span class="live-stip" aria-hidden="true"></span> <span><strong>{kijkers} mensen</strong> bekijken dit event nu</span></li>
				{/if}
				{#if vraag.verkochtWeek >= 3}
					<li class="vraag-regel"><span aria-hidden="true">🔥</span> <span><strong>{vraag.verkochtWeek} tickets</strong> verkocht deze week</span></li>
				{/if}
				{#if vraag.zoekers >= 2}
					<li class="vraag-regel"><span aria-hidden="true">🙋</span> <span><strong>{vraag.zoekers} mensen</strong> zoeken nog tickets</span></li>
				{/if}
			</ul>
		{/if}

		{#if melding}
			<p class="melding fout" role="alert">{melding}</p>
		{:else if toegevoegd}
			<p class="melding goed" role="status">
				Toegevoegd aan je winkelwagen. <a href="/winkelwagen#afrekenen">Nu afrekenen →</a>
			</p>
		{/if}

		<form
			method="POST"
			action="?/toevoegen"
			use:enhance={({ submitter }) => {
				bezig = submitter?.getAttribute('formaction')?.includes('afrekenen') ? 'koop' : 'wagen';
				return async ({ update }) => {
					await update({ reset: false });
					bezig = '';
				};
			}}
		>
			<input type="hidden" name="event_id" value={event.id} />

			<fieldset class="ticketkeuze">
				<legend>Kies je ticket</legend>
				{#each soorten as s (s.sleutel)}
					{@const vrij = s.aantal - s.inWinkelwagen}
					<label class="ticketoptie" class:gekozen={gekozen === s.sleutel}>
						<input type="radio" name="keuze" value={s.sleutel} bind:group={gekozen} />
						<span class="ticketoptie-naam">
							<strong>{label(s)}</strong>
							<span class="klein" class:schaars={vrij <= 3}>
								{vrij <= 3 ? `Nog maar ${vrij} over` : `${vrij} beschikbaar`}
							</span>
						</span>
						<span class="ticketoptie-prijs">{formatEuro(s.prijsCent)}</span>
					</label>
				{/each}
			</fieldset>

			<div class="aantal-regel">
				<label for="aantal">Aantal</label>
				<div class="stapper">
					<button type="button" onclick={() => (aantal = Math.max(1, aantal - 1))} disabled={aantal <= 1} aria-label="Eén minder">−</button>
					<input id="aantal" name="aantal" type="number" inputmode="numeric" min="1" max={maxAantal} bind:value={aantal} />
					<button type="button" onclick={() => (aantal = Math.min(maxAantal, aantal + 1))} disabled={aantal >= maxAantal} aria-label="Eén meer">+</button>
				</div>
			</div>

			<div class="totaal-regel">
				<span>Totaal</span>
				<strong>{formatEuro(totaal)}</strong>
			</div>

			<button type="submit" formaction="?/toevoegen&naar=afrekenen" class="knop knop-kopen knop-breed koop-nu" disabled={!!bezig}>
				{bezig === 'koop' ? 'Even geduld…' : 'Koop nu'}
			</button>
			<button type="submit" class="knop knop-rustig knop-breed" disabled={!!bezig}>
				{bezig === 'wagen' ? 'Toevoegen…' : 'In winkelwagen'}
			</button>
		</form>

		<ul class="koopbox-zekerheden">
			<li><span aria-hidden="true">✓</span> Tickets {w.levertijd} in je mail</li>
			<li><span aria-hidden="true">✓</span> Veilig betalen met {w.betaalmethode}</li>
			<li><span aria-hidden="true">✓</span> Geld terug als we niet kunnen leveren</li>
		</ul>
		{#if whatsapp}
			<p class="koopbox-vraag klein">
				Vraag? <a href={whatsapp} target="_blank" rel="noopener noreferrer">App ons direct</a>
			</p>
		{/if}
	{/if}
</div>
