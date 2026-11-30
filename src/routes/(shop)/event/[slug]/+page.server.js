// Eventpagina: details van één event + de tickets die nog beschikbaar zijn.
import { error, fail, redirect } from '@sveltejs/kit';
import { supabase, controleer } from '#lib/server/supabase.js';
import { voegToeAanWinkelwagen } from '#lib/server/winkelwagen.js';
import { releaseExpiredReservations } from '#lib/server/reserveringen.js';

export async function load({ params, locals }) {
	// Eerst verlopen reserveringen vrijgeven, zodat die tickets weer te koop staan.
	await releaseExpiredReservations();

	const event = controleer(
		await supabase
			.from('events')
			.select('id, naam, datum, locatie, slug')
			.eq('slug', params.slug)
			.is('verborgen_op', null) // verborgen event = 404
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
		const ticketId = (await request.formData()).get('ticket_id');
		const resultaat = await voegToeAanWinkelwagen(cookies, ticketId);

		if (!resultaat.ok) {
			return fail(resultaat.status, { melding: resultaat.melding });
		}

		// Post/Redirect/Get: na het toevoegen laden we de pagina opnieuw,
		// zodat header en ticketlijst de nieuwe winkelwagen laten zien.
		redirect(303, url.pathname);
	}
};
