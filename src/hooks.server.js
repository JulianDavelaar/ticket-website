// Draait bij ELK verzoek aan de server (pagina's, navigatie, form actions).
//
// 1. /admin: controleren of je bent ingelogd (behalve op /admin/login).
// 2. Winkel: de winkelwagen lezen en valideren, zodat elke load-functie en
//    action via `locals` een actuele, gecontroleerde winkelwagen heeft.
import { redirect } from '@sveltejs/kit';
import { laadWinkelwagen } from '#lib/server/winkelwagen.js';
import { isIngelogd } from '#lib/server/admin-sessie.js';

export async function handle({ event, resolve }) {
	// route.id is de map van de route, bv. '/admin/voorraad'. Die is ook gezet bij
	// data-verzoeken (navigatie) en form actions, dus die vallen er allemaal onder.
	const routeId = event.route.id ?? '';

	if (routeId === '/admin' || routeId.startsWith('/admin/')) {
		event.locals.isAdmin = isIngelogd(event.cookies);

		if (!event.locals.isAdmin && routeId !== '/admin/login') {
			const terug = encodeURIComponent(event.url.pathname);
			redirect(303, `/admin/login?terug=${terug}`);
		}

		// De admin heeft niets met de winkelwagen te maken.
		return resolve(event);
	}

	const { tickets, verwijderd } = await laadWinkelwagen(event.cookies);

	event.locals.winkelwagen = tickets;
	event.locals.verwijderdUitWinkelwagen = verwijderd;

	return resolve(event);
}
