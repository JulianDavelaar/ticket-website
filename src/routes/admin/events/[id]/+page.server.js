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
	centNaarInvoer,
	leesAfbeelding
} from '#lib/server/admin-events.js';
import { STANDAARD_DAGEN, soortSuggesties, vergelijkDagen, ticketLabel } from '#lib/ticketgroepen.js';
import { bekendeEnBestaandeNamen, bestaandeLocaties } from '#lib/server/admin-events.js';
import { eventsMetTekst, dubbeleTeksten } from '#lib/server/unieke-teksten.js';

const STATUS_VOLGORDE = ['beschikbaar', 'gereserveerd', 'verkocht', 'vervallen'];

async function haalEventOp(id) {
	if (!isUuid(id)) error(404, 'Dit event bestaat niet.');
	const event = controleer(
		await supabase.from('events').select('id, naam, datum, plaats, locatie, slug, verborgen_op, beschrijving, website, afbeelding, zittend, uitgelicht, seo_titel, seo_beschrijving').eq('id', id).maybeSingle()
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
				'id, dag, soort, afbeelding, inkoopprijs_cent, verkoopprijs_cent, status, gereserveerd_tot, order_id, ' +
					'bestelling:orders!tickets_order_id_fkey (ordernummer), order_tickets (order_id)'
			)
			.eq('event_id', event.id)
	);

	const tickets = rijen
		.map((ticket) => ({
			id: ticket.id,
			dag: ticket.dag ?? '',
			soort: ticket.soort,
			label: ticketLabel(ticket),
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
				vergelijkDagen(a.dag || null, b.dag || null) ||
				a.soort.localeCompare(b.soort, 'nl') ||
				a.verkoopCent - b.verkoopCent
		);

	const tel = (status) => tickets.filter((ticket) => ticket.status === status).length;

	// Suggesties voor dag en soort: wat dit event al heeft, plus de standaardwaarden.
	// Soorten ook van andere events, zodat je overal dezelfde namen gebruikt.
	const alleSoorten = controleer(await supabase.from('tickets').select('soort').limit(2000)).map((r) => r.soort);
	const uniek = (lijst) => [...new Set(lijst.filter(Boolean))];
	const suggesties = {
		dagen: uniek([...rijen.map((r) => r.dag), ...STANDAARD_DAGEN]).sort((a, b) => vergelijkDagen(a, b)),
		// Alleen soorten die bij dit event passen (stoel/rij alleen als het zittend is)
		soorten: soortSuggesties({
			zittend: event.zittend,
			vanDitEvent: uniek(rijen.map((r) => r.soort)),
			vanAndereEvents: uniek(alleSoorten)
		})
	};

	// Foto per soort (dag + soort): de eerste foto die bij een ticket van die groep staat.
	const fotoGroepen = new Map();
	for (const r of rijen) {
		const sleutel = `${r.dag ?? ''}|${r.soort}`;
		if (!fotoGroepen.has(sleutel)) {
			fotoGroepen.set(sleutel, { dag: r.dag ?? '', soort: r.soort, label: ticketLabel(r), afbeelding: r.afbeelding ?? '', aantal: 0 });
		}
		const g = fotoGroepen.get(sleutel);
		g.aantal += 1;
		if (!g.afbeelding && r.afbeelding) g.afbeelding = r.afbeelding;
	}
	const ooitInOrder = rijen.some((ticket) => ticket.order_id !== null || ticket.order_tickets.length > 0);

	return {
		event: {
			id: event.id,
			naam: event.naam,
			datum: event.datum,
			slug: event.slug,
			afbeelding: event.afbeelding,
			zittend: event.zittend,
			verborgen: event.verborgen_op !== null,
			voorbij: Date.parse(event.datum) < Date.now()
		},
		formWaarden: {
			naam: event.naam,
			datum: isoNaarAmsterdamInvoer(event.datum),
			plaats: event.plaats ?? '',
			locatie: event.locatie ?? '',
			slug: event.slug,
			beschrijving: event.beschrijving ?? '',
			website: event.website ?? '',
			afbeelding: event.afbeelding ?? '',
			zittend: event.zittend,
			seoTitel: event.seo_titel ?? '',
			seoBeschrijving: event.seo_beschrijving ?? '',
			uitgelicht: event.uitgelicht
		},
		suggesties,
		naamSuggesties: await bekendeEnBestaandeNamen(),
		bestaandeLocaties: await bestaandeLocaties(),
		fotoGroepen: [...fotoGroepen.values()].sort(
			(a, b) => vergelijkDagen(a.dag || null, b.dag || null) || a.soort.localeCompare(b.soort, 'nl')
		),
		tickets,
		aantallen: Object.fromEntries(STATUS_VOLGORDE.map((status) => [status, tel(status)])),
		verwijderbaar: !ooitInOrder,
		nieuw: url.searchParams.has('nieuw'),
		ticketsMislukt: url.searchParams.has('ticketsMislukt')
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

		// Geen (bijna) dezelfde teksten als een ander event (zie src/lib/server/unieke-teksten.js)
		const dubbel = dubbeleTeksten(waarden, await eventsMetTekst(event.id));
		if (Object.keys(dubbel).length > 0) {
			return fail(400, { actie: 'event', fouten: dubbel, waarden, melding: 'Een tekst lijkt te veel op die van een ander event. Kijk de rode meldingen na.' });
		}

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

	// Foto voor alle tickets van één soort (dag + soort) van dit event, ook verkochte:
	// de foto is alleen versiering en verandert niets aan de bestelling.
	soortFoto: async ({ params, request }) => {
		const event = await haalEventOp(params.id);
		const formData = await request.formData();
		const dag = String(formData.get('dag') ?? '').trim();
		const soort = String(formData.get('soort') ?? '').trim();
		if (!soort) return fail(400, { actie: 'foto', melding: 'Onbekende soort.' });

		let query = supabase
			.from('tickets')
			.update({ afbeelding: leesAfbeelding(formData.get('afbeelding')) })
			.eq('event_id', event.id)
			.eq('soort', soort);
		query = dag ? query.eq('dag', dag) : query.is('dag', null);
		const rijen = controleer(await query.select('id'));
		if (rijen.length === 0) return fail(404, { actie: 'foto', melding: 'Geen tickets van deze soort gevonden.' });

		return { actie: 'foto', sleutel: `${dag}|${soort}`, ok: 'Foto opgeslagen.' };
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
