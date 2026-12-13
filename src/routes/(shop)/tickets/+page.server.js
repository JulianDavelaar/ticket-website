// /tickets – alle beschikbare tickets op één pagina, gegroepeerd per event, dag en soort.
// Bovenaan "Uitgelicht": de events met de meeste beschikbare tickets.
import { fail, redirect } from '@sveltejs/kit';
import { haalKomendeEventsOp } from '#lib/server/events.js';
import { voegGroepToeAanWinkelwagen } from '#lib/server/winkelwagen.js';
import { groepeerTickets } from '#lib/ticketgroepen.js';
import { zoekEvents } from '#lib/zoeken.js';

const AANTAL_UITGELICHT = 3;

export async function load({ url, locals }) {
	const zoekterm = (url.searchParams.get('q') ?? '').trim().slice(0, 100);
	const idsInWinkelwagen = locals.winkelwagen.map((ticket) => ticket.id);
	const alleEvents = (await haalKomendeEventsOp({ metTickets: true }))
		.filter((event) => event.aantalBeschikbaar > 0)
		.map(({ tickets, ...event }) => ({ ...event, dagen: groepeerTickets(tickets, idsInWinkelwagen) }));

	// Zoeken op naam (ook artiest) of plaats/zaal; hoofdletters en accenten maken niet uit.
	// Dezelfde zoekfunctie als de suggesties onder de zoekbalk (src/lib/zoeken.js).
	const zoek = zoekterm.toLowerCase();
	const events = zoekEvents(alleEvents, zoekterm);

	// Uitgelicht: eerst de events die in de admin zijn aangevinkt (op datum), daarna
	// aangevuld met de meeste beschikbare tickets (bij gelijkspel: eerstvolgende datum).
	// Alleen zonder zoekterm, en pas vanaf 2 events (met één event valt er niets uit te lichten).
	const uitgelicht =
		!zoek && alleEvents.length >= 2
			? [...alleEvents]
					.sort(
						(a, b) =>
							Number(b.uitgelicht) - Number(a.uitgelicht) ||
							(a.uitgelicht && b.uitgelicht ? 0 : b.aantalBeschikbaar - a.aantalBeschikbaar) ||
							a.datum.localeCompare(b.datum)
					)
					.slice(0, AANTAL_UITGELICHT)
			: [];

	// Staat er minstens één aangevinkt event tussen, dan heet het "Onze tips"
	const metTips = uitgelicht.some((event) => event.uitgelicht);

	return { zoekterm, uitgelicht, metTips, events };
}

export const actions = {
	toevoegen: async ({ request, cookies, url }) => {
		const resultaat = await voegGroepToeAanWinkelwagen(cookies, await request.formData());

		if (!resultaat.ok) {
			return fail(resultaat.status, { melding: resultaat.melding });
		}

		// Terug naar dezelfde lijst (met zoekterm), zonder ?/toevoegen in de URL
		const terug = new URL(url);
		terug.search = url.searchParams.has('q') ? `?q=${encodeURIComponent(url.searchParams.get('q'))}` : '';
		redirect(303, terug.pathname + terug.search);
	}
};
