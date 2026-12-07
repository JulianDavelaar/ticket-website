// Bedankpagina: /bedankt/<order-id>
// Hier komt de klant terug van Mollie. We lezen de status uit ONZE database,
// niet uit Mollie: alleen de webhook werkt de status bij.
import { error } from '@sveltejs/kit';
import { supabase, controleer } from '#lib/server/supabase.js';
import { isUuid } from '#lib/server/winkelwagen.js';
import { releaseExpiredReservations } from '#lib/server/reserveringen.js';

export async function load({ params }) {
	if (!isUuid(params.orderId)) {
		error(404, 'Deze bestelling bestaat niet.');
	}

	// Komt er nooit een webhook (bv. tunnel was uit), dan zorgt dit ervoor dat
	// de pagina na 20 minuten "niet gelukt" toont in plaats van eeuwig te wachten.
	await releaseExpiredReservations();

	const order = controleer(
		await supabase
			.from('orders')
			.select(
				'id, ordernummer, status, bedrag_cent, order_tickets (ticket:tickets (type, verkoopprijs_cent, status, order_id, event:events (naam, datum, plaats, locatie)))'
			)
			.eq('id', params.orderId)
			.maybeSingle()
	);

	if (!order) {
		error(404, 'Deze bestelling bestaat niet.');
	}

	const tickets = order.order_tickets.map((rij) => rij.ticket);
	// Tickets die (nog) bij deze order horen: gereserveerd of verkocht voor deze order.
	const vanDezeOrder = tickets.filter((ticket) => ticket.order_id === order.id);

	// De order-status zegt niet alles: een mislukte betaling laat de order op 'open'
	// staan. Het verschil zie je aan de tickets.
	let fase;
	if (order.status === 'betaald' || order.status === 'geleverd') {
		fase = vanDezeOrder.length === tickets.length ? 'betaald' : 'betaald_met_probleem';
	} else if (order.status === 'open') {
		fase = vanDezeOrder.some((ticket) => ticket.status === 'gereserveerd') ? 'verwerken' : 'mislukt';
	} else {
		fase = 'terugbetaald';
	}

	return {
		fase,
		// Geleverd: dan staat op de pagina ook de knop voor een Trustpilot-review.
		geleverd: order.status === 'geleverd',
		// Alleen het leesbare nummer tonen. De pagina zelf is alleen bereikbaar via het
		// (niet te raden) uuid in de URL; met het korte nummer kan niemand een order openen.
		ordernummer: order.ordernummer,
		bedragCent: order.bedrag_cent,
		// Alleen wat de pagina toont (geen e-mailadres, geen interne velden).
		tickets: tickets.map((ticket) => ({
			type: ticket.type,
			verkoopprijsCent: ticket.verkoopprijs_cent,
			event: ticket.event
		}))
	};
}
