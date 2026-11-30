// Komende events met hun beschikbare tickets. Gebruikt door de homepage en /tickets.
import { supabase, controleer } from './supabase.js';
import { releaseExpiredReservations } from './reserveringen.js';

/**
 * @param {{ metTickets?: boolean }} [opties]
 *   metTickets: ook de losse beschikbare tickets meesturen (voor /tickets)
 * @returns {Promise<Array<{ naam, datum, locatie, slug, aantalBeschikbaar, vanafCent, tickets? }>>}
 */
export async function haalKomendeEventsOp({ metTickets = false } = {}) {
	// Eerst verlopen reserveringen vrijgeven, zodat die tickets weer meetellen.
	await releaseExpiredReservations();

	const events = controleer(
		await supabase
			.from('events')
			.select('naam, datum, locatie, slug, tickets (id, type, verkoopprijs_cent, status)')
			.gte('datum', new Date().toISOString())
			.is('verborgen_op', null) // verborgen events (zie /admin/events) niet tonen
			.order('datum')
	);

	return events.map((event) => {
		// Let op: inkoopprijs_cent vragen we bewust NIET op.
		const beschikbaar = event.tickets
			.filter((ticket) => ticket.status === 'beschikbaar')
			.sort((a, b) => a.verkoopprijs_cent - b.verkoopprijs_cent);

		return {
			naam: event.naam,
			datum: event.datum,
			locatie: event.locatie,
			slug: event.slug,
			aantalBeschikbaar: beschikbaar.length,
			vanafCent: beschikbaar[0]?.verkoopprijs_cent ?? null,
			...(metTickets
				? { tickets: beschikbaar.map(({ id, type, verkoopprijs_cent }) => ({ id, type, verkoopprijs_cent })) }
				: {})
		};
	});
}
