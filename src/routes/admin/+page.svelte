<script>
	import { enhance } from '$app/forms';
	import { formatEuro, formatDuur, formatKortDatum } from '#lib/format.js';

	let { data, form } = $props();

	// Welke order wordt nu op "geleverd" gezet (knop uitschakelen tegen dubbel tikken).
	let bezigMet = $state(null);

	/** mailto-link met het ordernummer alvast in het onderwerp. */
	function mailLink(order) {
		const onderwerp = encodeURIComponent(`Je tickets – order ${order.kortId}`);
		return `mailto:${order.email}?subject=${onderwerp}`;
	}
</script>

<svelte:head>
	<title>Werklijst · Admin</title>
</svelte:head>

{#if form?.melding}
	<p class="admin-melding fout" role="alert">{form.melding}</p>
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
						<code>{order.kortId}</code>
						<span class="bedrag">{formatEuro(order.bedragCent)}</span>
						<span class="wacht">
							{#if order.urgent}<span class="label-urgent">Urgent</span>{/if}
							wacht {formatDuur(order.wachtMinuten)}
						</span>
					</div>

					<a class="email" href={mailLink(order)}>{order.email}</a>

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
				</li>
			{/each}
		</ul>
	{/if}
</section>

<!-- 2. Recent geleverd -->
<section>
	<h2>Recent geleverd</h2>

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
						<th>Tickets</th>
						<th class="getal">Bedrag</th>
					</tr>
				</thead>
				<tbody>
					{#each data.recentGeleverd as order (order.id)}
						<tr>
							<td><code>{order.kortId}</code></td>
							<td class="nowrap">{order.geleverdOp ? formatKortDatum(order.geleverdOp) : '–'}</td>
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

<!-- 3. Openstaand: alleen ter info -->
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
							<td><code>{order.kortId}</code></td>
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
