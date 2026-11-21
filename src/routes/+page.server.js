// Overzicht: alle komende events, met de laagste prijs van de nog beschikbare tickets.
import { supabase, controleer } from '#lib/server/supabase.js';
import { releaseExpiredReservations } from '#lib/server/reserveringen.js';

export async function load() {
	// Eerst verlopen reserveringen vrijgeven, zodat die tickets weer meetellen.
	await releaseExpiredReservations();

	const events = controleer(
		await supabase
			.from('events')
			.select('naam, datum, locatie, slug, tickets (verkoopprijs_cent, status)')
			.gte('datum', new Date().toISOString())
			.order('datum')
	);

	return {
		// We sturen per event alleen terug wat de pagina nodig heeft (geen losse tickets).
		events: events.map((event) => {
			const prijzen = event.tickets
				.filter((ticket) => ticket.status === 'beschikbaar')
				.map((ticket) => ticket.verkoopprijs_cent);

			return {
				naam: event.naam,
				datum: event.datum,
				locatie: event.locatie,
				slug: event.slug,
				aantalBeschikbaar: prijzen.length,
				vanafCent: prijzen.length > 0 ? Math.min(...prijzen) : null
			};
		})
	};
}
