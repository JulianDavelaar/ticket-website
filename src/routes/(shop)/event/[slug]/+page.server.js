// Eventpagina: details van één event + de tickets die nog beschikbaar zijn,
// gegroepeerd per dag en soort.
import { error, fail, redirect } from '@sveltejs/kit';
import { supabase, controleer } from '#lib/server/supabase.js';
import { voegGroepToeAanWinkelwagen, MAX_TICKETS } from '#lib/server/winkelwagen.js';
import { releaseExpiredReservations } from '#lib/server/reserveringen.js';
import { badgesVoor, recentVerkochtPerEvent } from '#lib/server/events.js';
import { groepeerTickets } from '#lib/ticketgroepen.js';

export async function load({ params, locals, url }) {
	// Eerst verlopen reserveringen vrijgeven, zodat die tickets weer te koop staan.
	await releaseExpiredReservations();

	const event = controleer(
		await supabase
			.from('events')
			.select('id, naam, datum, plaats, locatie, slug, afbeelding, beschrijving, website, seo_titel, seo_beschrijving')
			.eq('slug', params.slug)
			.is('verborgen_op', null) // verborgen event = 404
			.maybeSingle()
	);

	if (!event) {
		error(404, 'Dit event bestaat niet (meer).');
	}

	// Let op: inkoopprijs_cent vragen we bewust NIET op.
	const dertigDagenTerug = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
	const [tickets, recent, zoekers] = await Promise.all([
		supabase
			.from('tickets')
			.select('id, dag, soort, verkoopprijs_cent, afbeelding')
			.eq('event_id', event.id)
			.eq('status', 'beschikbaar')
			.order('verkoopprijs_cent')
			.then(controleer),
		recentVerkochtPerEvent(),
		// Mensen die via /aanvragen lieten weten dat ze tickets voor dit event zoeken (30 dagen)
		supabase
			.from('aanvragen')
			.select('id', { count: 'exact', head: true })
			.eq('event_id', event.id)
			.gte('aangemaakt_op', dertigDagenTerug)
			.then(({ count, error: fout }) => {
				if (fout) console.error('[event] aanvragen tellen mislukt:', fout.message);
				return count ?? 0;
			})
	]);

	return {
		event,
		voorbij: new Date(event.datum) < new Date(),
		dagenTot: Math.ceil((Date.parse(event.datum) - Date.now()) / (24 * 60 * 60 * 1000)),
		toegevoegd: url.searchParams.has('toegevoegd'),
		dagen: groepeerTickets(
			tickets,
			locals.winkelwagen.map((ticket) => ticket.id)
		),
		aantalBeschikbaar: tickets.length,
		// Laagste prijs (tickets zijn al op prijs gesorteerd), voor Google
		vanafCent: tickets[0]?.verkoopprijs_cent ?? null,
		badges: badgesVoor(tickets.length, recent.get(event.id) ?? 0),
		// Echte vraag, voor de koopbox. Alleen getoond als het getal iets zegt.
		vraag: {
			verkochtWeek: recent.get(event.id) ?? 0,
			zoekers
		},
		maxPerKeer: MAX_TICKETS - locals.winkelwagen.length
	};
}

export const actions = {
	toevoegen: async ({ request, cookies, url }) => {
		const resultaat = await voegGroepToeAanWinkelwagen(cookies, await request.formData());

		if (!resultaat.ok) {
			return fail(resultaat.status, { melding: resultaat.melding });
		}

		// "Koop nu": meteen door naar afrekenen.
		if (url.searchParams.get('naar') === 'afrekenen') redirect(303, '/winkelwagen#afrekenen');

		// Post/Redirect/Get: na het toevoegen laden we de pagina opnieuw,
		// zodat header en ticketlijst de nieuwe winkelwagen laten zien.
		redirect(303, `${url.pathname}?toegevoegd`);
	}
};
