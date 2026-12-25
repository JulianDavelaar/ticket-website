// De homepage is de hele winkel op één pagina: komende events (met ?q=… gefilterd op de
// zoekterm), tickets aanvragen, tickets verkopen en de nieuwsbrief.
import { haalKomendeEventsOp } from '#lib/server/events.js';
import { haalEventsVoorAanvraag, verwerkAanvraag } from '#lib/server/aanvragen.js';
import { verwerkAanbieding } from '#lib/server/aanbiedingen.js';
import { verwerkAanmelding } from '#lib/server/nieuwsbrief.js';
import { zoekEvents } from '#lib/zoeken.js';

export async function load({ url }) {
	const zoekterm = (url.searchParams.get('q') ?? '').trim().slice(0, 100);
	const [events, aanvraagEvents] = await Promise.all([haalKomendeEventsOp(), haalEventsVoorAanvraag()]);

	return {
		zoekterm,
		// Zoeken: alleen events met tickets, net als de suggesties onder de zoekbalk.
		// Anders alles op datum, met de events die in de admin "Uitgelicht" zijn vooraan.
		events: zoekterm
			? zoekEvents(events, zoekterm).filter((e) => e.aantalBeschikbaar > 0)
			: events.toSorted((a, b) => Number(b.uitgelicht) - Number(a.uitgelicht)),
		aanvraagEvents,
		vandaag: new Date().toISOString().slice(0, 10)
	};
}

export const actions = {
	aanvragen: verwerkAanvraag,
	verkopen: verwerkAanbieding,
	nieuwsbrief: verwerkAanmelding
};
