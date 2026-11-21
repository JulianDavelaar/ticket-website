// Eventpagina: details van één event + de tickets die nog beschikbaar zijn.
import { error, fail, redirect } from '@sveltejs/kit';
import { supabase, controleer } from '#lib/server/supabase.js';
import { isUuid, leesIds, schrijfIds, MAX_TICKETS } from '#lib/server/winkelwagen.js';
import { releaseExpiredReservations } from '#lib/server/reserveringen.js';

export async function load({ params, locals }) {
	// Eerst verlopen reserveringen vrijgeven, zodat die tickets weer te koop staan.
	await releaseExpiredReservations();

	const event = controleer(
		await supabase
			.from('events')
			.select('id, naam, datum, locatie')
			.eq('slug', params.slug)
			.maybeSingle()
	);

	if (!event) {
		error(404, 'Dit event bestaat niet (meer).');
	}

	// Let op: inkoopprijs_cent vragen we bewust NIET op.
	const tickets = controleer(
		await supabase
			.from('tickets')
			.select('id, type, verkoopprijs_cent')
			.eq('event_id', event.id)
			.eq('status', 'beschikbaar')
			.order('verkoopprijs_cent')
	);

	return {
		event,
		tickets,
		// Zo kan de pagina tonen welke tickets je al in je winkelwagen hebt.
		idsInWinkelwagen: locals.winkelwagen.map((ticket) => ticket.id)
	};
}

export const actions = {
	toevoegen: async ({ request, cookies, url }) => {
		const formulier = await request.formData();
		const ticketId = formulier.get('ticket_id');

		if (!isUuid(ticketId)) {
			return fail(400, { melding: 'Onbekend ticket.' });
		}

		// Altijd opnieuw in de database kijken: het formulier kan oud zijn.
		const ticket = controleer(
			await supabase.from('tickets').select('id, status').eq('id', ticketId).maybeSingle()
		);

		if (!ticket || ticket.status !== 'beschikbaar') {
			return fail(409, { melding: 'Dit ticket is helaas niet meer beschikbaar.' });
		}

		const ids = leesIds(cookies);

		if (!ids.includes(ticketId)) {
			if (ids.length >= MAX_TICKETS) {
				return fail(400, { melding: `Je kunt maximaal ${MAX_TICKETS} tickets tegelijk kopen.` });
			}
			schrijfIds(cookies, [...ids, ticketId]);
		}

		// Post/Redirect/Get: na het toevoegen laden we de pagina opnieuw,
		// zodat header en ticketlijst de nieuwe winkelwagen laten zien.
		redirect(303, url.pathname);
	}
};
