// /admin/events/[id] – één event bewerken, verbergen of verwijderen, en zijn
// tickets beheren (toevoegen, bewerken, vervallen, terugzetten).
//
// Regels:
// - Alleen tickets op 'beschikbaar' zijn te bewerken of op 'vervallen' te zetten.
//   Elke wijziging zet de status in de WHERE: is het ticket intussen gereserveerd
//   of verkocht, dan verandert er niets en krijg je een melding.
// - Terugzetten naar 'beschikbaar' kan alleen bij tickets die je zelf op vervallen
//   hebt gezet (order_id leeg). Na een refund "niet verkregen" blijft order_id staan.
// - Verwijderen kan alleen als geen ticket ooit in een order zat (zie fase9.sql).
import { error, fail, redirect } from '@sveltejs/kit';
import { supabase, controleer } from '#lib/server/supabase.js';
import { releaseExpiredReservations } from '#lib/server/reserveringen.js';
import { isUuid } from '#lib/server/winkelwagen.js';
import {
	leesEventFormulier,
	leesTicketFormulier,
	vrijeSlug,
	isDubbeleSlug,
	isoNaarAmsterdamInvoer,
	centNaarInvoer
} from '#lib/server/admin-events.js';

const STATUS_VOLGORDE = ['beschikbaar', 'gereserveerd', 'verkocht', 'vervallen'];

async function haalEventOp(id) {
	if (!isUuid(id)) error(404, 'Dit event bestaat niet.');
	const event = controleer(
		await supabase.from('events').select('id, naam, datum, locatie, slug, verborgen_op').eq('id', id).maybeSingle()
	);
	if (!event) error(404, 'Dit event bestaat niet (meer).');
	return event;
}

export async function load({ params, url }) {
	await releaseExpiredReservations();
	const event = await haalEventOp(params.id);

	const rijen = controleer(
		await supabase
			.from('tickets')
			.select(
				'id, type, inkoopprijs_cent, verkoopprijs_cent, status, gereserveerd_tot, order_id, ' +
					'bestelling:orders!tickets_order_id_fkey (ordernummer), order_tickets (order_id)'
			)
			.eq('event_id', event.id)
	);

	const tickets = rijen
		.map((ticket) => ({
			id: ticket.id,
			type: ticket.type,
			inkoopCent: ticket.inkoopprijs_cent,
			verkoopCent: ticket.verkoopprijs_cent,
			inkoop: centNaarInvoer(ticket.inkoopprijs_cent),
			verkoop: centNaarInvoer(ticket.verkoopprijs_cent),
			status: ticket.status,
			gereserveerdTot: ticket.gereserveerd_tot,
			ordernummer: ticket.bestelling?.ordernummer ?? null,
			terugzetbaar: ticket.status === 'vervallen' && ticket.order_id === null
		}))
		.sort(
			(a, b) =>
				STATUS_VOLGORDE.indexOf(a.status) - STATUS_VOLGORDE.indexOf(b.status) ||
				a.type.localeCompare(b.type, 'nl') ||
				a.verkoopCent - b.verkoopCent
		);

	const tel = (status) => tickets.filter((ticket) => ticket.status === status).length;
	const ooitInOrder = rijen.some((ticket) => ticket.order_id !== null || ticket.order_tickets.length > 0);

	return {
		event: {
			id: event.id,
			naam: event.naam,
			datum: event.datum,
			slug: event.slug,
			verborgen: event.verborgen_op !== null,
			voorbij: Date.parse(event.datum) < Date.now()
		},
		formWaarden: {
			naam: event.naam,
			datum: isoNaarAmsterdamInvoer(event.datum),
			locatie: event.locatie,
			slug: event.slug
		},
		tickets,
		aantallen: Object.fromEntries(STATUS_VOLGORDE.map((status) => [status, tel(status)])),
		verwijderbaar: !ooitInOrder,
		nieuw: url.searchParams.has('nieuw')
	};
}

/** Ticket-id uit het formulier, gecontroleerd. */
async function leesTicketId(request) {
	const formData = await request.formData();
	const ticketId = String(formData.get('ticket_id') ?? '');
	return { formData, ticketId: isUuid(ticketId) ? ticketId : null };
}

/**
 * Wijzigt één ticket van dit event, maar alleen als het nog `vanStatus` heeft.
 * @returns {Promise<boolean>} true als er echt iets gewijzigd is
 */
async function wijzigTicket(eventId, ticketId, vanStatus, wijziging, extra = (q) => q) {
	const rijen = controleer(
		await extra(
			supabase.from('tickets').update(wijziging).eq('id', ticketId).eq('event_id', eventId).eq('status', vanStatus)
		).select('id')
	);
	return rijen.length > 0;
}

export const actions = {
	opslaan: async ({ params, request }) => {
		const event = await haalEventOp(params.id);
		const { fouten, waarden, gegevens } = leesEventFormulier(await request.formData(), {
			oudeDatum: event.datum
		});
		if (!gegevens) return fail(400, { actie: 'event', fouten, waarden });

		const gevraagdeSlug = gegevens.slug;
		gegevens.slug = await vrijeSlug(gevraagdeSlug, event.id);
		const { error: fout } = await supabase.from('events').update(gegevens).eq('id', event.id);
		if (fout) {
			if (isDubbeleSlug(fout)) {
				return fail(409, { actie: 'event', waarden, fouten: { slug: 'Deze slug is net door een ander event in gebruik genomen.' } });
			}
			console.error('[admin/events] opslaan mislukt:', fout);
			return fail(500, { actie: 'event', waarden, fouten: {}, melding: 'Opslaan is mislukt. Probeer het opnieuw.' });
		}

		return {
			actie: 'event',
			ok: gegevens.slug !== gevraagdeSlug ? `Opgeslagen. De slug bestond al en is ${gegevens.slug} geworden.` : 'Opgeslagen.'
		};
	},

	verbergen: async ({ params }) => {
		const event = await haalEventOp(params.id);
		controleer(await supabase.from('events').update({ verborgen_op: new Date().toISOString() }).eq('id', event.id));
		return { actie: 'zichtbaarheid', ok: 'Het event is verborgen: het staat niet meer in de winkel.' };
	},

	tonen: async ({ params }) => {
		const event = await haalEventOp(params.id);
		controleer(await supabase.from('events').update({ verborgen_op: null }).eq('id', event.id));
		return { actie: 'zichtbaarheid', ok: 'Het event staat weer in de winkel.' };
	},

	verwijderen: async ({ params }) => {
		const event = await haalEventOp(params.id);
		const resultaat = controleer(await supabase.rpc('verwijder_event', { p_event_id: event.id }));
		if (resultaat === 'heeft_orders') {
			return fail(409, {
				actie: 'verwijderen',
				melding: 'Er zitten (of zaten) tickets van dit event in een order. Verwijderen kan niet meer; verberg het event in plaats daarvan.'
			});
		}
		redirect(303, '/admin/events?verwijderd');
	},

	ticketsToevoegen: async ({ params, request }) => {
		const event = await haalEventOp(params.id);
		const { fouten, waarden, gegevens } = leesTicketFormulier(await request.formData(), { metAantal: true });
		if (!gegevens) return fail(400, { actie: 'toevoegen', fouten, waarden });

		if (Date.parse(event.datum) < Date.now()) {
			return fail(400, { actie: 'toevoegen', fouten: {}, waarden, melding: 'Dit event is al geweest; je kunt geen tickets meer toevoegen.' });
		}

		const { aantal, ...ticket } = gegevens;
		// Eén insert met alle rijen: of ze komen er allemaal in, of geen enkele.
		const rijen = Array.from({ length: aantal }, () => ({ ...ticket, event_id: event.id }));
		controleer(await supabase.from('tickets').insert(rijen));

		return {
			actie: 'toevoegen',
			ok: aantal === 1 ? '1 ticket toegevoegd.' : `${aantal} tickets toegevoegd.`,
			// Type en prijzen laten staan: handig als je nog een soort toevoegt.
			waarden: { ...waarden, aantal: '1' }
		};
	},

	ticketBewerken: async ({ params, request }) => {
		const event = await haalEventOp(params.id);
		const { formData, ticketId } = await leesTicketId(request);
		if (!ticketId) return fail(400, { actie: 'ticket', melding: 'Onbekend ticket.' });

		const { fouten, waarden, gegevens } = leesTicketFormulier(formData);
		if (!gegevens) return fail(400, { actie: 'ticket', ticketId, fouten, waarden });

		const { aantal, ...wijziging } = gegevens;
		const gelukt = await wijzigTicket(event.id, ticketId, 'beschikbaar', wijziging);
		if (!gelukt) {
			return fail(409, { actie: 'ticket', ticketId, melding: 'Dit ticket is niet meer beschikbaar (net gereserveerd of verkocht); er is niets gewijzigd.' });
		}
		return { actie: 'ticket', ticketId, ok: 'Ticket opgeslagen.' };
	},

	ticketVervallen: async ({ params, request }) => {
		const event = await haalEventOp(params.id);
		const { ticketId } = await leesTicketId(request);
		if (!ticketId) return fail(400, { actie: 'ticket', melding: 'Onbekend ticket.' });

		const gelukt = await wijzigTicket(event.id, ticketId, 'beschikbaar', { status: 'vervallen' });
		if (!gelukt) {
			return fail(409, { actie: 'ticket', ticketId, melding: 'Dit ticket is niet meer beschikbaar (net gereserveerd of verkocht); er is niets gewijzigd.' });
		}
		return { actie: 'ticket', ticketId, ok: 'Ticket staat op vervallen.' };
	},

	ticketTerugzetten: async ({ params, request }) => {
		const event = await haalEventOp(params.id);
		const { ticketId } = await leesTicketId(request);
		if (!ticketId) return fail(400, { actie: 'ticket', melding: 'Onbekend ticket.' });

		const gelukt = await wijzigTicket(event.id, ticketId, 'vervallen', { status: 'beschikbaar' }, (q) =>
			q.is('order_id', null)
		);
		if (!gelukt) {
			return fail(409, { actie: 'ticket', ticketId, melding: 'Dit ticket kan niet worden teruggezet (het is via een refund vervallen of al gewijzigd).' });
		}
		return { actie: 'ticket', ticketId, ok: 'Ticket staat weer op beschikbaar en is te koop.' };
	}
};
