<script>
	import { formatEuro, formatKortDatum } from '#lib/format.js';

	let { data } = $props();

	const tijd = new Intl.DateTimeFormat('nl-NL', {
		hour: '2-digit',
		minute: '2-digit',
		timeZone: 'Europe/Amsterdam'
	});
</script>

<svelte:head>
	<title>Voorraad · Admin</title>
</svelte:head>

<h1>Voorraad</h1>

<dl class="totalen">
	<div>
		<dt>Beschikbaar</dt>
		<dd>{data.totalen.beschikbaar}</dd>
	</div>
	<div>
		<dt>Gereserveerd</dt>
		<dd>{data.totalen.gereserveerd}</dd>
	</div>
	<div>
		<dt>Verkocht</dt>
		<dd>{data.totalen.verkocht}</dd>
	</div>
	<div>
		<dt>Vervallen</dt>
		<dd>{data.totalen.vervallen}</dd>
	</div>
	<div>
		<dt>Marge verkocht</dt>
		<dd>{formatEuro(data.totalen.margeVerkochtCent)}</dd>
	</div>
</dl>

<div class="tabel-kader">
	<table>
		<thead>
			<tr>
				<th>Event</th>
				<th>Type</th>
				<th class="getal">Inkoop</th>
				<th class="getal">Verkoop</th>
				<th class="getal">Marge</th>
				<th>Status</th>
			</tr>
		</thead>
		<tbody>
			{#each data.tickets as ticket (ticket.id)}
				<tr>
					<td>
						{ticket.event}
						<div class="zacht klein">{formatKortDatum(ticket.eventDatum)}</div>
					</td>
					<td>{ticket.type}</td>
					<td class="getal">{formatEuro(ticket.inkoopCent)}</td>
					<td class="getal">{formatEuro(ticket.verkoopCent)}</td>
					<td class="getal" class:negatief={ticket.margeCent < 0}>{formatEuro(ticket.margeCent)}</td>
					<td class="nowrap">
						<span class="status status-{ticket.status}">{ticket.status}</span>
						{#if ticket.status === 'gereserveerd' && ticket.gereserveerdTot}
							<div class="zacht klein">tot {tijd.format(new Date(ticket.gereserveerdTot))}</div>
						{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
