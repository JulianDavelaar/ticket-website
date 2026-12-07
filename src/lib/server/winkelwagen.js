// Winkelwagen = een cookie met een JSON-array van ticket-id's.
// De cookie is httpOnly (JavaScript in de browser kan er niet bij) en
// 30 minuten geldig; elke wijziging (toevoegen/verwijderen) start die 30 minuten opnieuw.
import { supabase, controleer } from './supabase.js';

const COOKIE_NAAM = 'winkelwagen';
const COOKIE_TOT = 'winkelwagen_tot';
const GELDIG_SECONDEN = 30 * 60;
export const MAX_TICKETS = 10;

const UUID_PATROON = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Is dit een geldige uuid? Voorkomt dat rommel uit een cookie of formulier de database in gaat. */
export function isUuid(waarde) {
	return typeof waarde === 'string' && UUID_PATROON.test(waarde);
}

/** Leest de ticket-id's uit de cookie. Kapotte of ongeldige inhoud wordt genegeerd. */
export function leesIds(cookies) {
	const ruw = cookies.get(COOKIE_NAAM);
	if (!ruw) return [];

	try {
		const ids = JSON.parse(ruw);
		if (!Array.isArray(ids)) return [];
		// Alleen geldige uuid's, en elke id maar één keer.
		return [...new Set(ids.filter(isUuid))];
	} catch {
		return [];
	}
}

/** Schrijft de ticket-id's naar de cookie (of verwijdert de cookie als hij leeg is). */
export function schrijfIds(cookies, ids) {
	if (ids.length === 0) {
		cookies.delete(COOKIE_NAAM, { path: '/' });
		cookies.delete(COOKIE_TOT, { path: '/' });
		return;
	}

	const opties = {
		path: '/',
		httpOnly: true,
		sameSite: /** @type {const} */ ('lax'),
		maxAge: GELDIG_SECONDEN
		// `secure` zet SvelteKit zelf aan, behalve op http://localhost.
	};
	cookies.set(COOKIE_NAAM, JSON.stringify(ids), opties);
	// De browser stuurt de vervaltijd van een cookie niet mee; daarom bewaren we
	// hem apart, voor de afteltimer op /winkelwagen.
	cookies.set(COOKIE_TOT, String(Date.now() + GELDIG_SECONDEN * 1000), opties);
}

/**
 * Wanneer de winkelwagen verloopt (ms sinds 1970), of null als dat onbekend is
 * (lege winkelwagen, of een winkelwagen van vóór de timer).
 */
export function leesVerlooptOm(cookies) {
	const tot = Number(cookies.get(COOKIE_TOT));
	if (!Number.isFinite(tot) || tot <= 0) return null;
	// Nooit verder dan 30 minuten vooruit, ook niet als iemand de cookie aanpast.
	return Math.min(tot, Date.now() + GELDIG_SECONDEN * 1000);
}

/**
 * Haalt de tickets uit de winkelwagen op en controleert of ze nog beschikbaar zijn.
 * Tickets die niet meer bestaan of niet meer 'beschikbaar' zijn, gaan uit de cookie.
 *
 * Geeft terug: { tickets, verwijderd }
 *  - tickets: de geldige tickets (met event-info), in de volgorde waarin ze zijn toegevoegd
 *  - verwijderd: hoeveel tickets er zojuist uit de winkelwagen zijn gehaald
 */
export async function laadWinkelwagen(cookies) {
	const ids = leesIds(cookies);
	if (ids.length === 0) return { tickets: [], verwijderd: 0 };

	// Let op: inkoopprijs_cent vragen we bewust NIET op; die mag nooit naar de bezoeker.
	const rijen = controleer(
		await supabase
			.from('tickets')
			.select('id, type, verkoopprijs_cent, status, event:events (naam, datum, plaats, locatie, slug, verborgen_op)')
			.in('id', ids)
	);

	const tickets = ids
		.map((id) => rijen.find((ticket) => ticket.id === id))
		// Tickets van een verborgen event (zie /admin/events) gaan er ook uit.
		.filter((ticket) => ticket && ticket.status === 'beschikbaar' && ticket.event.verborgen_op === null);

	const verwijderd = ids.length - tickets.length;
	if (verwijderd > 0) {
		schrijfIds(
			cookies,
			tickets.map((ticket) => ticket.id)
		);
	}

	return { tickets, verwijderd };
}

/**
 * Zet een ticket in de winkelwagen (gebruikt door de eventpagina en /tickets).
 * Kijkt altijd opnieuw in de database: het formulier kan oud zijn.
 * @returns {Promise<{ ok: true } | { ok: false, status: number, melding: string }>}
 */
export async function voegToeAanWinkelwagen(cookies, ticketId) {
	if (!isUuid(ticketId)) {
		return { ok: false, status: 400, melding: 'Onbekend ticket.' };
	}

	const ticket = controleer(
		await supabase
			.from('tickets')
			.select('id, status, event:events (verborgen_op)')
			.eq('id', ticketId)
			.maybeSingle()
	);
	if (!ticket || ticket.status !== 'beschikbaar' || ticket.event.verborgen_op !== null) {
		return { ok: false, status: 409, melding: 'Dit ticket is helaas niet meer beschikbaar.' };
	}

	const ids = leesIds(cookies);
	if (!ids.includes(ticketId)) {
		if (ids.length >= MAX_TICKETS) {
			return { ok: false, status: 400, melding: `Je kunt maximaal ${MAX_TICKETS} tickets tegelijk kopen.` };
		}
		schrijfIds(cookies, [...ids, ticketId]);
	}
	return { ok: true };
}

/**
 * Zet één ticket uit een groep (event + dag + soort + prijs) in de winkelwagen.
 * De koper kiest geen los ticket: we pakken een vrij ticket dat nog niet in de
 * winkelwagen zit. Gebruikt door de eventpagina en /tickets.
 * @param {FormData} formData  met event_id, dag (mag leeg), soort en prijs (cent)
 * @returns {Promise<{ ok: true } | { ok: false, status: number, melding: string }>}
 */
export async function voegGroepToeAanWinkelwagen(cookies, formData) {
	const eventId = String(formData.get('event_id') ?? '');
	let dag = String(formData.get('dag') ?? '').trim();
	let soort = String(formData.get('soort') ?? '').trim();
	let prijsCent = Number(formData.get('prijs'));

	// Koopbox: één keuzerondje "dag|soort|prijs" (de sleutel uit groepeerTickets)
	const keuze = String(formData.get('keuze') ?? '');
	if (keuze) {
		const delen = keuze.split('|');
		dag = (delen.shift() ?? '').trim();
		prijsCent = Number(delen.pop());
		soort = delen.join('|').trim();
	}

	if (!isUuid(eventId) || !soort || soort.length > 100 || dag.length > 40 || !Number.isInteger(prijsCent)) {
		return { ok: false, status: 400, melding: 'Onbekend ticket.' };
	}

	const ids = leesIds(cookies);
	if (ids.length >= MAX_TICKETS) {
		return { ok: false, status: 400, melding: `Je kunt maximaal ${MAX_TICKETS} tickets tegelijk kopen.` };
	}

	let query = supabase
		.from('tickets')
		.select('id, event:events!inner (verborgen_op)')
		.eq('event_id', eventId)
		.eq('soort', soort)
		.eq('verkoopprijs_cent', prijsCent)
		.eq('status', 'beschikbaar')
		.is('event.verborgen_op', null)
		.order('id')
		.limit(MAX_TICKETS + 1);
	query = dag ? query.eq('dag', dag) : query.is('dag', null);

	// Aantal: 1 als het formulier niets meestuurt (oude knop), anders 1 t/m wat er nog past.
	const gevraagd = Number(formData.get('aantal') ?? 1);
	if (!Number.isInteger(gevraagd) || gevraagd < 1) return { ok: false, status: 400, melding: 'Kies een aantal.' };
	const ruimte = MAX_TICKETS - ids.length;
	if (gevraagd > ruimte) {
		return { ok: false, status: 400, melding: `Je kunt maximaal ${MAX_TICKETS} tickets tegelijk kopen.` };
	}

	const vrij = controleer(await query).filter((ticket) => !ids.includes(ticket.id));
	if (vrij.length === 0) {
		return { ok: false, status: 409, melding: 'Van dit ticket zijn er helaas geen meer beschikbaar.' };
	}
	if (vrij.length < gevraagd) {
		return {
			ok: false,
			status: 409,
			melding: `Er ${vrij.length === 1 ? 'is' : 'zijn'} er nog maar ${vrij.length} van dit ticket. Kies een kleiner aantal.`
		};
	}

	schrijfIds(cookies, [...ids, ...vrij.slice(0, gevraagd).map((ticket) => ticket.id)]);
	return { ok: true };
}
