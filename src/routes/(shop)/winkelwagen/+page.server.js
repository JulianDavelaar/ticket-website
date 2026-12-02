// Winkelwagenpagina. De tickets zijn al gelezen en gevalideerd in src/hooks.server.js.
import { fail, redirect } from '@sveltejs/kit';
import { BASE_URL } from '#lib/server/base-url.js';
import { supabase, controleer } from '#lib/server/supabase.js';
import { leesIds, schrijfIds, leesVerlooptOm } from '#lib/server/winkelwagen.js';
import { mollie, centNaarMollieBedrag } from '#lib/server/mollie.js';
import { BEDRIJFSGEGEVENS } from '#lib/bedrijfsgegevens.js';
import { reserveerTickets, annuleerReservering } from '#lib/server/reserveringen.js';

// Eenvoudige controle: iets@iets.iets, zonder spaties.
const EMAIL_PATROON = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// SvelteKit 3 staat een redirect naar een ander domein alleen toe als je dat
// domein expliciet noemt. Dit is het domein van Mollie's betaalpagina.
const MOLLIE_CHECKOUT_ORIGIN = 'https://www.mollie.com';

export function load({ locals, cookies }) {
	const tickets = locals.winkelwagen;
	const totaalCent = tickets.reduce((som, ticket) => som + ticket.verkoopprijs_cent, 0);
	// Resterende tijd in ms (niet het tijdstip zelf: de klok van de bezoeker kan afwijken).
	const verlooptOm = tickets.length > 0 ? leesVerlooptOm(cookies) : null;
	const resterendMs = verlooptOm === null ? null : Math.max(0, verlooptOm - Date.now());

	return { tickets, totaalCent, resterendMs };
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
	},

	afrekenen: async ({ request, cookies, locals }) => {
		const formulier = await request.formData();
		const email = String(formulier.get('email') ?? '').trim();

		if (!EMAIL_PATROON.test(email)) {
			return fail(400, { email, melding: 'Vul een geldig e-mailadres in.' });
		}

		// De winkelwagen is aan het begin van dit verzoek al gevalideerd (hooks.server.js).
		const ticketIds = locals.winkelwagen.map((ticket) => ticket.id);

		if (ticketIds.length === 0) {
			return fail(400, { email, melding: 'Je winkelwagen is leeg.' });
		}

		// ── Stap 1-3: controleren, reserveren en order aanmaken (één transactie in de database)
		const reservering = await reserveerTickets(ticketIds, email);

		if (reservering.nietBeschikbaar.length > 0) {
			// Iemand was ons net voor. Er is niets gereserveerd; haal die tickets uit de cart.
			schrijfIds(
				cookies,
				ticketIds.filter((id) => !reservering.nietBeschikbaar.includes(id))
			);
			console.log(
				`[afrekenen] ${reservering.nietBeschikbaar.length} ticket(s) niet meer beschikbaar, niets gereserveerd`
			);

			return fail(409, {
				email,
				melding:
					'Niet alle tickets zijn nog beschikbaar. We hebben ze uit je winkelwagen gehaald; controleer je bestelling en probeer het opnieuw.'
			});
		}

		const { orderId, ordernummer, bedragCent } = reservering;
		console.log(
			`[afrekenen] order ${orderId} (${ordernummer}): ${ticketIds.length} ticket(s) gereserveerd, ${bedragCent} cent`
		);

		// ── Stap 4-5: betaling aanmaken bij Mollie en het payment-id opslaan.
		// Gaat hier iets mis, dan draaien we de reservering terug.
		let checkoutUrl;

		try {
			const betaling = await mollie.payments.create({
				amount: { currency: 'EUR', value: centNaarMollieBedrag(bedragCent) },
				// Het leesbare ordernummer: dit ziet de klant bij Mollie en op het bankafschrift.
				description: `Bestelling ${ordernummer} – ${BEDRIJFSGEGEVENS.handelsnaam}`,
				redirectUrl: `${BASE_URL}/bedankt/${orderId}`,
				webhookUrl: `${BASE_URL}/api/webhook`,
				metadata: { orderId, ordernummer },
				locale: 'nl_NL'
			});
			console.log(`[afrekenen] order ${orderId}: Mollie-betaling ${betaling.id} aangemaakt`);

			controleer(
				await supabase.from('orders').update({ mollie_payment_id: betaling.id }).eq('id', orderId)
			);

			checkoutUrl = betaling.getCheckoutUrl();
			if (!checkoutUrl) {
				throw new Error('Mollie gaf geen checkout-URL terug');
			}
			// Hier controleren (en niet pas bij redirect()), zodat een onverwachte
			// URL de reservering netjes terugdraait in plaats van hem te laten hangen.
			if (new URL(checkoutUrl).origin !== MOLLIE_CHECKOUT_ORIGIN) {
				throw new Error(`Onverwachte checkout-URL van Mollie: ${checkoutUrl}`);
			}
		} catch (fout) {
			console.error(
				`[afrekenen] order ${orderId}: betaling aanmaken mislukt, reservering wordt teruggedraaid`,
				fout
			);

			try {
				await annuleerReservering(orderId);
				console.log(`[afrekenen] order ${orderId}: reservering teruggedraaid`);
			} catch (annuleerFout) {
				// Lukt ook dit niet (database onbereikbaar?), dan ruimt
				// releaseExpiredReservations() de tickets na 20 minuten alsnog op.
				console.error(
					`[afrekenen] order ${orderId}: terugdraaien mislukt, tickets komen na 20 min vanzelf vrij`,
					annuleerFout
				);
			}

			return fail(502, {
				email,
				melding:
					'Het starten van de betaling is mislukt. Er is niets afgeschreven; probeer het over een paar minuten opnieuw.'
			});
		}

		// ── Stap 7 vóór stap 6: de cart legen moet vóór de redirect,
		// want na redirect() wordt er niets meer uitgevoerd.
		schrijfIds(cookies, []);

		// ── Stap 6: naar de betaalpagina van Mollie.
		redirect(303, checkoutUrl, { external: [MOLLIE_CHECKOUT_ORIGIN] });
	}
};
