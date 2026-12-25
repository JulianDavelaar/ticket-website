// /tickets-verkopen – hetzelfde formulier als op de homepage (#verkopen), maar op een eigen
// pagina, zodat mensen die in Google zoeken om hun tickets te verkopen ons ook vinden.
import { haalEventsVoorAanvraag } from '#lib/server/aanvragen.js';
import { verwerkAanbieding } from '#lib/server/aanbiedingen.js';

export async function load() {
	return {
		events: (await haalEventsVoorAanvraag()).map(({ naam }) => ({ naam })),
		vandaag: new Date().toISOString().slice(0, 10)
	};
}

export const actions = { verkopen: verwerkAanbieding };
