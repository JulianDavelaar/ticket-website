// Alles rond reserveren, betalen en vrijgeven van tickets.
// Het echte werk gebeurt in Postgres-functies (zie supabase/fase2.sql), omdat
// die als één transactie draaien. Hier staan alleen dunne JavaScript-wrappers.
import { supabase, controleer } from './supabase.js';

/**
 * Zet alle tickets met een verlopen reservering terug op 'beschikbaar'.
 * Wordt aangeroepen bij het laden van pagina's; er is (nog) geen cron.
 */
export async function releaseExpiredReservations() {
	const aantal = controleer(await supabase.rpc('release_expired_reservations'));

	if (aantal > 0) {
		console.log(`[reserveringen] ${aantal} ticket(s) met verlopen reservering vrijgegeven`);
	}

	return aantal;
}

/**
 * Stap 1-3 van afrekenen: controleren, reserveren (20 min) en order aanmaken.
 * Geeft terug: { orderId, ordernummer, bedragCent, nietBeschikbaar }
 * Als nietBeschikbaar niet leeg is, is er NIETS veranderd in de database.
 */
export async function reserveerTickets(ticketIds, email) {
	const resultaat = controleer(
		await supabase.rpc('reserveer_tickets', { p_ticket_ids: ticketIds, p_email: email })
	);

	return {
		orderId: resultaat.order_id ?? null,
		ordernummer: resultaat.ordernummer ?? null, // leesbaar, bv. TM-7K3Q9X (fase8.sql)
		bedragCent: resultaat.bedrag_cent ?? null,
		nietBeschikbaar: resultaat.niet_beschikbaar ?? []
	};
}

/** Draait een reservering volledig terug (tickets vrij, order weg). */
export async function annuleerReservering(orderId) {
	controleer(await supabase.rpc('annuleer_reservering', { p_order_id: orderId }));
}

/**
 * Betaling gelukt: order op 'betaald', tickets op 'verkocht'.
 * Geeft terug: { resultaat: 'betaald' | 'al_verwerkt' | 'onbekende_order', missende_tickets }
 */
export async function verwerkBetaald(orderId) {
	return controleer(await supabase.rpc('verwerk_betaald', { p_order_id: orderId }));
}

/**
 * Betaling mislukt/verlopen/geannuleerd: tickets van deze order terug op 'beschikbaar'.
 * Geeft terug: { resultaat: 'vrijgegeven' | 'al_verwerkt' | 'onbekende_order', aantal }
 */
export async function geefTicketsVrij(orderId) {
	return controleer(await supabase.rpc('geef_tickets_vrij', { p_order_id: orderId }));
}
