<script>
	import { enhance } from '$app/forms';
	import { formatEuro, formatDuur, formatKortDatum } from '#lib/format.js';
	import { refundStatusInfo } from '#lib/refunds.js';
	import RefundFormulier from '#lib/admin/RefundFormulier.svelte';
	import MailStatus from '#lib/admin/MailStatus.svelte';

	/** Foutmelding van "Mail opnieuw sturen" voor deze order, of null. */
	const mailFout = (order) => (form?.mailOrderId === order.id ? form.melding : null);
	/** Idem voor "Geleverd-mail opnieuw sturen". */
	const geleverdMailFout = (order) => (form?.geleverdMailOrderId === order.id ? form.melding : null);

	let { data, form } = $props();

	// Welke order wordt nu op "geleverd" gezet (knop uitschakelen tegen dubbel tikken).
	let bezigMet = $state(null);

	/** mailto-link met het ordernummer alvast in het onderwerp. */
	function mailLink(order) {
		const onderwerp = encodeURIComponent(`Je tickets – bestelling ${order.ordernummer}`);
		return `mailto:${order.email}?subject=${onderwerp}`;
	}
</script>

<svelte:head>
	<title>Werklijst · Admin</title>
</svelte:head>

{#if form?.melding}
	<p class="admin-melding fout" role="alert">{form.melding}</p>
{/if}

{#if data.mailMelding}
	<p class="admin-melding refund-ok" role="status">{data.mailMelding}</p>
{/if}

{#if data.placeholders.length > 0}
	<p class="admin-melding waarschuwing">
		<strong>Nog in te vullen:</strong> in <code>src/lib/bedrijfsgegevens.js</code> staan nog placeholders
		({data.placeholders.join(', ')}). Die komen ook in de bevestigingsmail aan klanten terecht.
	</p>
{/if}

{#if data.refundMelding}
	{@const info = refundStatusInfo(data.refundMelding.status)}
	<p class="admin-melding refund-{info.soort}" role="status">
		Order <code>{data.refundMelding.ordernummer}</code> is terugbetaald. Status bij Mollie:
		<strong>{info.tekst}</strong>
		{#if !data.refundMelding.live}
			<span class="zacht">(status op het moment van terugbetalen; Mollie was nu niet bereikbaar)</span>
		{/if}
	</p>
{/if}

<!-- 1. Te leveren: het belangrijkste -->
<section>
	<h1>Te leveren <span class="teller">{data.teLeveren.length}</span></h1>

	{#if data.teLeveren.length === 0}
		<p class="leeg">Niets te leveren. 🎉</p>
	{:else}
		<ul class="orderkaarten">
			{#each data.teLeveren as order (order.id)}
				<li class="orderkaart" class:urgent={order.urgent}>
					<div class="orderkop">
						<code>{order.ordernummer}</code>
						<span class="bedrag">{formatEuro(order.bedragCent)}</span>
						<span class="wacht">
							{#if order.urgent}<span class="label-urgent">Urgent</span>{/if}
							wacht {formatDuur(order.wachtMinuten)}
						</span>
					</div>

					<a class="email" href={mailLink(order)}>{order.email}</a>

					<MailStatus {order} fout={mailFout(order)} />

					{#if order.nietLeverbaar > 0}
						<p class="admin-melding fout">
							{order.nietLeverbaar} ticket(s) niet leverbaar (al aan iemand anders gegeven).
							Lever de rest en betaal het verschil terug.
						</p>
					{/if}

					<ul class="ticketregels">
						{#each order.tickets as ticket, i (i)}
							<li class:niet-leverbaar={!ticket.leverbaar}>
								{ticket.event} <span class="zacht">· {ticket.type}</span>
							</li>
						{/each}
					</ul>

					<form
						method="POST"
						action="?/geleverd"
						class="geleverd-formulier"
						use:enhance={() => {
							bezigMet = order.id;
							return async ({ update }) => {
								await update();
								bezigMet = null;
							};
						}}
					>
						<input type="hidden" name="order_id" value={order.id} />
						<button type="submit" class="knop-geleverd" disabled={bezigMet === order.id}>
							{bezigMet === order.id ? 'Bezig…' : 'Geleverd'}
						</button>
					</form>

					<RefundFormulier {order} fout={form?.refundOrderId === order.id ? form.melding : null} />
				</li>
			{/each}
		</ul>
	{/if}
</section>

<!-- Aanvragen via de homepage -->
<section id="aanvragen">
	<h2>
		Aanvragen
		<span class="teller">{data.aanvragen.filter((a) => a.status === 'nieuw').length}</span>
		<span class="zacht">nieuw</span>
	</h2>

	{#if data.aanvragen.length === 0}
		<p class="leeg">Nog geen aanvragen.</p>
	{:else}
		<div class="tabel-kader">
			<table>
				<thead>
					<tr>
						<th>Binnen</th>
						<th>Event</th>
						<th>Datum</th>
						<th class="getal">Aantal</th>
						<th>Contact</th>
						<th>Status</th>
					</tr>
				</thead>
				<tbody>
					{#each data.aanvragen as aanvraag (aanvraag.id)}
						<tr class:afgehandeld={aanvraag.status === 'afgehandeld'}>
							<td class="nowrap">{formatKortDatum(aanvraag.aangemaakt_op)}</td>
							<td>
								{aanvraag.event_naam}
								{#if aanvraag.dag || aanvraag.soort}<br /><span class="zacht">{[aanvraag.dag, aanvraag.soort].filter(Boolean).join(" · ")}</span>{/if}
								{#if !aanvraag.event_id}<br /><span class="zacht">(zelf getypt)</span>{/if}
							</td>
							<td class="nowrap">{aanvraag.datum}</td>
							<td class="getal">{aanvraag.aantal}</td>
							<td>
								<a href="mailto:{aanvraag.email}?subject={encodeURIComponent(`Je aanvraag: ${aanvraag.event_naam}`)}"
									>{aanvraag.email}</a
								>
								{#if aanvraag.telefoon}<div class="zacht klein">{aanvraag.telefoon}</div>{/if}
							</td>
							<td class="nowrap">
								{#if aanvraag.status === 'nieuw'}
									<form method="POST" action="?/aanvraagAfgehandeld" use:enhance>
										<input type="hidden" name="aanvraag_id" value={aanvraag.id} />
										<button type="submit" class="secundair klein-knop">Afgehandeld</button>
									</form>
								{:else}
									<span class="zacht">afgehandeld</span>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>

<!-- Aangeboden tickets via /tickets-verkopen (wij kopen in) -->
<section id="aanbiedingen">
	<h2>
		Aangeboden tickets
		<span class="teller">{data.aanbiedingen.filter((a) => a.status === 'nieuw').length}</span>
		<span class="zacht">nieuw</span>
	</h2>

	{#if data.aanbiedingen.length === 0}
		<p class="leeg">Nog geen aangeboden tickets.</p>
	{:else}
		<div class="tabel-kader">
			<table>
				<thead>
					<tr>
						<th>Binnen</th>
						<th>Event</th>
						<th>Datum</th>
						<th class="getal">Aantal</th>
						<th class="getal">Vraagprijs</th>
						<th>Verkoper</th>
						<th>Status</th>
					</tr>
				</thead>
				<tbody>
					{#each data.aanbiedingen as aanbieding (aanbieding.id)}
						<tr class:afgehandeld={aanbieding.status === 'afgehandeld'}>
							<td class="nowrap">{formatKortDatum(aanbieding.aangemaakt_op)}</td>
							<td>
								{aanbieding.event_naam}
								{#if aanbieding.soort}<br /><span class="zacht">{aanbieding.soort}</span>{/if}
								{#if aanbieding.opmerking}<div class="zacht klein" style="white-space:pre-line;max-width:32ch;">{aanbieding.opmerking}</div>{/if}
							</td>
							<td class="nowrap">{aanbieding.datum}</td>
							<td class="getal">{aanbieding.aantal}</td>
							<td class="getal nowrap">
								{aanbieding.vraagprijs_cent === null ? '–' : formatEuro(aanbieding.vraagprijs_cent)}
							</td>
							<td>
								{aanbieding.naam}<br />
								<a
									href="mailto:{aanbieding.email}?subject={encodeURIComponent(`Je tickets voor ${aanbieding.event_naam}`)}"
									>{aanbieding.email}</a
								>
								{#if aanbieding.telefoon}<div class="zacht klein">{aanbieding.telefoon}</div>{/if}
							</td>
							<td class="nowrap">
								{#if aanbieding.status === 'nieuw'}
									<form method="POST" action="?/aanbiedingAfgehandeld" use:enhance>
										<input type="hidden" name="aanbieding_id" value={aanbieding.id} />
										<button type="submit" class="secundair klein-knop">Afgehandeld</button>
									</form>
								{:else}
									<span class="zacht">afgehandeld</span>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>

<!-- Nieuwsbrief: alleen tellingen (versturen komt later) -->
<section>
	<h2>Nieuwsbrief</h2>
	<p>
		<strong>{data.nieuwsbrief.totaal}</strong> actieve aanmelding(en):
		{data.nieuwsbrief.perMail} per e-mail, {data.nieuwsbrief.perWhatsapp} per WhatsApp/sms.
		<span class="zacht">({data.nieuwsbrief.wachtend} wachten nog op bevestiging)</span>
	</p>
</section>

<!-- 2. Recent geleverd -->
<section id="geleverd">
	<h2>Recent geleverd</h2>

	{#if data.geleverdMailMislukt}
		<p class="admin-melding fout" role="alert">
			De order staat op geleverd, maar de mail "Je tickets zijn verstuurd" is niet verstuurd. Probeer het
			hieronder opnieuw.
		</p>
	{/if}

	{#if data.recentGeleverd.length === 0}
		<p class="leeg">Nog niets geleverd.</p>
	{:else}
		<div class="tabel-kader">
			<table>
				<thead>
					<tr>
						<th>Order</th>
						<th>Geleverd</th>
						<th>E-mail</th>
						<th>Mails</th>
						<th>Tickets</th>
						<th class="getal">Bedrag</th>
						<th>Actie</th>
					</tr>
				</thead>
				<tbody>
					{#each data.recentGeleverd as order (order.id)}
						<tr>
							<td><code>{order.ordernummer}</code></td>
							<td class="nowrap">{order.geleverdOp ? formatKortDatum(order.geleverdOp) : '–'}</td>
							<td>{order.email}</td>
							<td class="actie">
								<MailStatus {order} fout={mailFout(order)} />
								<MailStatus
									{order}
									soort="geleverd"
									fout={geleverdMailFout(order)}
								/>
							</td>
							<td>{order.tickets.map((t) => `${t.event} · ${t.type}`).join(', ')}</td>
							<td class="getal">{formatEuro(order.bedragCent)}</td>
							<td class="actie"><RefundFormulier {order} fout={form?.refundOrderId === order.id ? form.melding : null} /></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>

<!-- 3. Terugbetaald: voor de eigen administratie -->
<section>
	<h2>Terugbetaald <span class="zacht">(laatste 20)</span></h2>

	{#if data.terugbetaald.length === 0}
		<p class="leeg">Nog niets terugbetaald.</p>
	{:else}
		<div class="tabel-kader">
			<table>
				<thead>
					<tr>
						<th>Order</th>
						<th>Terugbetaald</th>
						<th>E-mail</th>
						<th class="getal">Bedrag</th>
						<th>Reden</th>
						<th>Refund-id</th>
						<th>Status bij Mollie</th>
					</tr>
				</thead>
				<tbody>
					{#each data.terugbetaald as order (order.id)}
						{@const info = refundStatusInfo(order.refundStatus)}
						<tr>
							<td><code>{order.ordernummer}</code></td>
							<td class="nowrap">
								{order.terugbetaaldOp ? formatKortDatum(order.terugbetaaldOp) : '–'}
							</td>
							<td>{order.email}</td>
							<td class="getal">{formatEuro(order.bedragCent)}</td>
							<td>{order.refundReden ?? '–'}</td>
							<td><code>{order.refundId ?? '–'}</code></td>
							<td><span class="refund-status refund-{info.soort}">{info.tekst}</span></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>

<!-- 4. Openstaand: alleen ter info -->
<section>
	<h2>Openstaand <span class="zacht">(ouder dan 30 min, afgebroken betalingen)</span></h2>

	{#if data.openstaand.length === 0}
		<p class="leeg">Geen openstaande orders.</p>
	{:else}
		<div class="tabel-kader">
			<table>
				<thead>
					<tr>
						<th>Order</th>
						<th>Aangemaakt</th>
						<th>E-mail</th>
						<th>Tickets</th>
						<th class="getal">Bedrag</th>
					</tr>
				</thead>
				<tbody>
					{#each data.openstaand as order (order.id)}
						<tr>
							<td><code>{order.ordernummer}</code></td>
							<td class="nowrap">{formatKortDatum(order.aangemaaktOp)}</td>
							<td>{order.email}</td>
							<td>{order.tickets.map((t) => `${t.event} · ${t.type}`).join(', ')}</td>
							<td class="getal">{formatEuro(order.bedragCent)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>
