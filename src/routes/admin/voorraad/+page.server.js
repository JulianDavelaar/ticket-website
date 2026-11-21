// /admin/voorraad – alle tickets met inkoop, verkoop en marge. Alleen lezen.
// Toegang wordt gecontroleerd in src/hooks.server.js; alleen hier komt de
// inkoopprijs ooit in een pagina terecht.
import { supabase, controleer } from '#lib/server/supabase.js';
import { releaseExpiredReservations } from '#lib/server/reserveringen.js';

export async function load() {
	// Eerst verlopen reserveringen vrijgeven, zodat de tellingen kloppen.
	await releaseExpiredReservations();

	const rijen = controleer(
		await supabase
			.from('tickets')
			.select(
				'id, type, inkoopprijs_cent, verkoopprijs_cent, status, gereserveerd_tot, event:events (naam, datum)'
			)
	);

	const tickets = rijen
		.map((ticket) => ({
			id: ticket.id,
			event: ticket.event.naam,
			eventDatum: ticket.event.datum,
			type: ticket.type,
			inkoopCent: ticket.inkoopprijs_cent,
			verkoopCent: ticket.verkoopprijs_cent,
			margeCent: ticket.verkoopprijs_cent - ticket.inkoopprijs_cent,
			status: ticket.status,
			gereserveerdTot: ticket.gereserveerd_tot
		}))
		// Op eventdatum, dan event, dan type
		.sort(
			(a, b) =>
				a.eventDatum.localeCompare(b.eventDatum) ||
				a.event.localeCompare(b.event) ||
				a.type.localeCompare(b.type)
		);

	const tel = (status) => tickets.filter((ticket) => ticket.status === status).length;

	return {
		tickets,
		totalen: {
			beschikbaar: tel('beschikbaar'),
			gereserveerd: tel('gereserveerd'),
			verkocht: tel('verkocht'),
			vervallen: tel('vervallen'),
			// Alleen verkochte tickets. Vervallen tickets (refund "niet verkregen")
			// tellen bewust niet mee.
			margeVerkochtCent: tickets
				.filter((ticket) => ticket.status === 'verkocht')
				.reduce((som, ticket) => som + ticket.margeCent, 0)
		}
	};
}
