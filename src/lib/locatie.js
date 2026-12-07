// Plaats en locatie (zaal) van een event: zoeken, controleren en tonen.
// Mag zowel op de server als in de browser draaien.
//
// In de database (zie supabase/fase13.sql):
//   events.plaats   woonplaats, precies zoals het "label" in src/lib/data/woonplaatsen.json
//                   (bv. "Amsterdam", "Den Haag", "Alteveer (Noordenveld)")
//   events.locatie  zaal, stadion of terrein (optioneel), bv. "Ziggo Dome"
import woonplaatsen from '#lib/data/woonplaatsen.json' with { type: 'json' };
import { bekendeLocaties } from '#lib/data/bekende-locaties.js';

export const MIN_ZOEK = 2;
export const MAX_SUGGESTIES = 8;

/** Hoofdletters en accenten maken niet uit: "Súdwest" → "sudwest". */
export function normaal(tekst) {
	return String(tekst ?? '')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/\s+/g, ' ')
		.trim();
}

// Tonen staat in format.js (zonder de grote plaatsenlijst, zodat de winkel die niet hoeft te laden).
export { formatLocatie } from '#lib/format.js';

// ── Plaatsen ──────────────────────────────────────────────────────────────

// Per plaats alle zoektermen (naam, officiële naam, aliassen) vooraf genormaliseerd.
const plaatsIndex = woonplaatsen.map((p) => ({
	plaats: p,
	termen: [...new Set([p.naam, p.officieel, p.label, ...p.aliassen].map(normaal))]
}));

const perLabel = new Map(woonplaatsen.map((p) => [normaal(p.label), p]));

/**
 * Suggesties voor het veld "Plaats": vanaf 2 letters, max. 8, eerst de plaatsen
 * waarvan een naam met de zoekterm BEGINT, daarna de rest.
 * @returns {{ waarde: string, tekst: string, extra: string }[]}
 */
export function zoekPlaatsen(zoekterm) {
	const zoek = normaal(zoekterm);
	if (zoek.length < MIN_ZOEK) return [];
	const begint = [];
	const bevat = [];
	for (const { plaats, termen } of plaatsIndex) {
		if (termen.some((t) => t.startsWith(zoek))) begint.push(plaats);
		else if (termen.some((t) => t.includes(zoek))) bevat.push(plaats);
	}
	// Binnen "begint met": exacte treffer en kortere namen eerst (Ede vóór Ederveen)
	begint.sort((a, b) => (normaal(a.naam) === zoek ? -1 : 0) - (normaal(b.naam) === zoek ? -1 : 0) || a.naam.length - b.naam.length || a.label.localeCompare(b.label, 'nl'));
	return [...begint, ...bevat].slice(0, MAX_SUGGESTIES).map((p) => ({ waarde: p.label, tekst: p.label, extra: p.provincie }));
}

/**
 * De geldige schrijfwijze (het label) van een plaats, of null als hij niet in de lijst staat.
 * Accepteert ook een unieke naam of alias, zodat het zonder JavaScript ook werkt
 * ("den bosch" → "'s-Hertogenbosch").
 */
export function geldigePlaats(invoer) {
	const zoek = normaal(invoer);
	if (!zoek) return null;
	const opLabel = perLabel.get(zoek);
	if (opLabel) return opLabel.label;
	const treffers = plaatsIndex.filter(({ termen }) => termen.includes(zoek));
	return treffers.length === 1 ? treffers[0].plaats.label : null;
}

// ── Locaties (zalen) ──────────────────────────────────────────────────────

/**
 * Alle zalen voor de suggesties: de bekende locaties plus wat al bij events is
 * ingevuld (alleen events met een plaats). Dubbele eruit.
 * @param {{ locatie: string | null, plaats: string | null }[]} vanEvents
 * @returns {{ naam: string, plaats: string | null }[]}
 */
export function alleLocaties(vanEvents = []) {
	const gezien = new Map();
	for (const l of [...bekendeLocaties, ...vanEvents.map((e) => ({ naam: e.locatie, plaats: e.plaats }))]) {
		if (!l.naam || !l.plaats) continue;
		const sleutel = normaal(l.naam) + '|' + normaal(l.plaats);
		if (!gezien.has(sleutel)) gezien.set(sleutel, { naam: l.naam.trim(), plaats: l.plaats });
	}
	return [...gezien.values()].sort((a, b) => a.naam.localeCompare(b.naam, 'nl'));
}

/**
 * Suggesties voor het veld "Locatie / zaal": vanaf 2 letters, max. 8.
 * Zoekt op de naam van de zaal en op de plaats ("amster" toont de zalen in Amsterdam).
 * @param {{ naam: string, plaats: string | null }[]} locaties
 */
export function zoekLocaties(zoekterm, locaties) {
	const zoek = normaal(zoekterm);
	if (zoek.length < MIN_ZOEK) return [];
	const scoor = (l) => {
		const naam = normaal(l.naam);
		if (naam.startsWith(zoek) || naam.split(/[\s(-]+/).some((w) => w.startsWith(zoek))) return 0;
		if (naam.includes(zoek)) return 1;
		if (normaal(l.plaats).startsWith(zoek)) return 2;
		return -1;
	};
	return locaties
		.map((l) => ({ l, s: scoor(l) }))
		.filter(({ s }) => s >= 0)
		.sort((a, b) => a.s - b.s)
		.slice(0, MAX_SUGGESTIES)
		.map(({ l }) => ({ waarde: l.naam, tekst: l.naam, extra: l.plaats ?? '', plaats: l.plaats }));
}
