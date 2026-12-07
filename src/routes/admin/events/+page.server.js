// /admin/events – alle events met per status het aantal tickets.
// Komende events bovenaan; voorbije en verborgen events in een blok eronder.
import { supabase, controleer } from '#lib/server/supabase.js';
import { releaseExpiredReservations } from '#lib/server/reserveringen.js';
import { formatLocatie } from '#lib/format.js';

export async function load({ url }) {
	// Eerst verlopen reserveringen vrijgeven, zodat de tellingen kloppen.
	await releaseExpiredReservations();

	const rijen = controleer(
		await supabase
			.from('events')
			.select('id, naam, datum, plaats, locatie, slug, verborgen_op, tickets (status)')
			.order('datum')
	);

	const nu = Date.now();
	const events = rijen.map((event) => {
		const tel = (status) => event.tickets.filter((ticket) => ticket.status === status).length;
		return {
			id: event.id,
			naam: event.naam,
			datum: event.datum,
			locatie: formatLocatie(event),
			// Oud event van vóór fase13.sql waarvan de plaats nog niet bekend is: even nalopen
			plaatsOntbreekt: !event.plaats,
			slug: event.slug,
			verborgen: event.verborgen_op !== null,
			voorbij: Date.parse(event.datum) < nu,
			aantallen: {
				beschikbaar: tel('beschikbaar'),
				gereserveerd: tel('gereserveerd'),
				verkocht: tel('verkocht'),
				vervallen: tel('vervallen')
			}
		};
	});

	return {
		komend: events.filter((event) => !event.verborgen && !event.voorbij),
		verborgen: events.filter((event) => event.verborgen),
		// Nieuwste eerst
		voorbij: events.filter((event) => !event.verborgen && event.voorbij).reverse(),
		verwijderd: url.searchParams.has('verwijderd')
	};
}
