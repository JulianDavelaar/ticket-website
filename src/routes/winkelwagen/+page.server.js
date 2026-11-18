// Winkelwagenpagina. De tickets zijn al gelezen en gevalideerd in src/hooks.server.js.
import { redirect } from '@sveltejs/kit';
import { leesIds, schrijfIds } from '#lib/server/winkelwagen.js';

export function load({ locals }) {
	const tickets = locals.winkelwagen;
	const totaalCent = tickets.reduce((som, ticket) => som + ticket.verkoopprijs_cent, 0);

	return { tickets, totaalCent };
}

export const actions = {
	verwijderen: async ({ request, cookies }) => {
		const formulier = await request.formData();
		const ticketId = formulier.get('ticket_id');

		const ids = leesIds(cookies);
		schrijfIds(
			cookies,
			ids.filter((id) => id !== ticketId)
		);

		// Post/Redirect/Get, zie de toelichting in event/[slug]/+page.server.js.
		redirect(303, '/winkelwagen');
	}
};
