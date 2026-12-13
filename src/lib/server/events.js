// Komende events met hun beschikbare tickets. Gebruikt door de homepage, /tickets
// en de eventpagina. Ook de badges ("Nog maar 2 tickets", "Veel gevraagd") worden
// hier berekend, altijd uit echte data.
import { supabase, controleer } from './supabase.js';
import { releaseExpiredReservations } from './reserveringen.js';
import { soortenOverzicht } from '#lib/ticketgroepen.js';
import { formatLocatie } from '#lib/format.js';

/** "Nog maar X tickets" bij zoveel of minder beschikbare tickets (en minstens 1). */
export const NOG_MAAR_VANAF = 3;
/** "Veel gevraagd" als er in de afgelopen VEEL_GEVRAAGD_DAGEN zoveel of meer tickets zijn verkocht. */
export const VEEL_GEVRAAGD_AANTAL = 5;
export const VEEL_GEVRAAGD_DAGEN = 7;

/**
 * Verkochte tickets per event in de afgelopen VEEL_GEVRAAGD_DAGEN (via verkocht_sinds()
 * uit supabase/fase10.sql; terugbetaalde tickets tellen niet mee).
 * @returns {Promise<Map<string, number>>} event_id → aantal
 */
export async function recentVerkochtPerEvent() {
	const sinds = new Date(Date.now() - VEEL_GEVRAAGD_DAGEN * 24 * 60 * 60 * 1000).toISOString();
	const rijen = controleer(await supabase.rpc('verkocht_sinds', { p_sinds: sinds }));
	const perEvent = new Map();
	for (const r of rijen ?? []) perEvent.set(r.event_id, (perEvent.get(r.event_id) ?? 0) + r.aantal);
	return perEvent;
}

/** Badges voor één event. Alleen wat klopt; zonder reden geen badge. */
export function badgesVoor(aantalBeschikbaar, recentVerkocht) {
	return {
		nogMaar: aantalBeschikbaar > 0 && aantalBeschikbaar <= NOG_MAAR_VANAF ? aantalBeschikbaar : null,
		veelGevraagd: recentVerkocht >= VEEL_GEVRAAGD_AANTAL
	};
}

/**
 * @param {{ metTickets?: boolean }} [opties]
 *   metTickets: ook de losse beschikbare tickets meesturen (voor /tickets)
 */
export async function haalKomendeEventsOp({ metTickets = false } = {}) {
	// Eerst verlopen reserveringen vrijgeven, zodat die tickets weer meetellen.
	await releaseExpiredReservations();

	const [events, recent] = await Promise.all([
		supabase
			.from('events')
			.select(
				'id, naam, datum, plaats, locatie, slug, afbeelding, uitgelicht, tickets (id, dag, soort, verkoopprijs_cent, status, afbeelding)'
			)
			.gte('datum', new Date().toISOString())
			.is('verborgen_op', null) // verborgen events (zie /admin/events) niet tonen
			.order('datum')
			.then(controleer),
		recentVerkochtPerEvent()
	]);

	return events.map((event) => {
		// Let op: inkoopprijs_cent vragen we bewust NIET op.
		const beschikbaar = event.tickets
			.filter((ticket) => ticket.status === 'beschikbaar')
			.sort((a, b) => a.verkoopprijs_cent - b.verkoopprijs_cent)
			.map(({ id, dag, soort, verkoopprijs_cent, afbeelding }) => ({
				id,
				dag,
				soort,
				verkoopprijs_cent,
				afbeelding
			}));

		return {
			id: event.id,
			naam: event.naam,
			datum: event.datum,
			locatie: formatLocatie(event), // "Zaal, Plaats"
			slug: event.slug,
			afbeelding: event.afbeelding,
			uitgelicht: event.uitgelicht,
			aantalBeschikbaar: beschikbaar.length,
			vanafCent: beschikbaar[0]?.verkoopprijs_cent ?? null,
			soorten: soortenOverzicht(beschikbaar),
			badges: badgesVoor(beschikbaar.length, recent.get(event.id) ?? 0),
			...(metTickets ? { tickets: beschikbaar } : {})
		};
	});
}
