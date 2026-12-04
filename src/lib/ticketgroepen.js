// Tickets groeperen per dag en soort (zie supabase/fase10.sql).
// Losse tickets met dezelfde dag, soort en prijs zijn voor de koper hetzelfde:
// die tonen we als één regel met een aantal, en de koopknop pakt er een vrij
// ticket uit (zie voegGroepToeAanWinkelwagen in src/lib/server/winkelwagen.js).

const DAGVOLGORDE = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag', 'weekend'];

/** Standaardwaarden voor de keuzelijsten in de admin (aangevuld met wat er al is). */
export const STANDAARD_DAGEN = ['Vrijdag', 'Zaterdag', 'Zondag', 'Weekend'];
/** Soorten voor een staand event of festival. */
export const STANDAARD_SOORTEN = ['Regular', 'Early Entrance', 'VIP', 'Camping'];
/** Soorten voor een zittend event (events.zittend). */
export const ZITTEND_SOORTEN = ['Zitplaats', 'Balkon', 'Parterre', 'VIP'];
/** Herkent soorten met een stoel of rij ("Rij 3, stoel 12", "Zitplaats balkon"). */
export const ZITPLAATS_PATROON = /(rij|stoel|zitplaats|balkon|parterre|loge)/i;

/**
 * Suggesties voor het veld "soort" in de admin: alleen wat bij het event past.
 * Stoel/rij alleen bij een zittend event; anders Regular, Early Entrance, VIP,
 * Camping. Soorten die dit event al heeft, staan er altijd bij. Vrij typen kan altijd.
 * @param {{ zittend: boolean, vanDitEvent: string[], vanAndereEvents: string[] }} opties
 */
export function soortSuggesties({ zittend, vanDitEvent, vanAndereEvents }) {
	const passend = vanAndereEvents.filter((soort) => ZITPLAATS_PATROON.test(soort) === zittend);
	return [...new Set([...(zittend ? ZITTEND_SOORTEN : STANDAARD_SOORTEN), ...vanDitEvent, ...passend])]
		.filter(Boolean)
		.sort((a, b) => a.localeCompare(b, 'nl'));
}

/** Volgorde van dagen: zonder dag eerst, dan ma–zo, dan weekend, dan de rest op naam. */
export function dagRang(dag) {
	if (!dag) return -1;
	const i = DAGVOLGORDE.indexOf(dag.toLowerCase());
	return i === -1 ? DAGVOLGORDE.length : i;
}

export function vergelijkDagen(a, b) {
	return dagRang(a) - dagRang(b) || (a ?? '').localeCompare(b ?? '', 'nl');
}

/** "Zaterdag · Regular" of "Staanplaats" (zonder dag). */
export function ticketLabel({ dag, soort }) {
	return dag ? `${dag} · ${soort}` : soort;
}

/**
 * @param {{ id: string, dag: string | null, soort: string, verkoopprijs_cent: number, afbeelding?: string | null }[]} tickets
 *        alleen beschikbare tickets
 * @param {string[]} [idsInWinkelwagen]
 * @returns {{ dag: string | null, soorten: { sleutel: string, dag: string | null, soort: string, prijsCent: number,
 *            aantal: number, inWinkelwagen: number, afbeelding: string | null }[] }[]}
 */
export function groepeerTickets(tickets, idsInWinkelwagen = []) {
	const inWagen = new Set(idsInWinkelwagen);
	const groepen = new Map();

	for (const t of tickets) {
		const sleutel = `${t.dag ?? ''}|${t.soort}|${t.verkoopprijs_cent}`;
		let g = groepen.get(sleutel);
		if (!g) {
			g = {
				sleutel,
				dag: t.dag ?? null,
				soort: t.soort,
				prijsCent: t.verkoopprijs_cent,
				aantal: 0,
				inWinkelwagen: 0,
				afbeelding: null
			};
			groepen.set(sleutel, g);
		}
		g.aantal += 1;
		if (inWagen.has(t.id)) g.inWinkelwagen += 1;
		g.afbeelding ??= t.afbeelding ?? null;
	}

	const perDag = new Map();
	for (const g of groepen.values()) {
		if (!perDag.has(g.dag)) perDag.set(g.dag, []);
		perDag.get(g.dag).push(g);
	}

	return [...perDag.entries()]
		.sort(([a], [b]) => vergelijkDagen(a, b))
		.map(([dag, soorten]) => ({
			dag,
			soorten: soorten.sort((a, b) => a.prijsCent - b.prijsCent || a.soort.localeCompare(b.soort, 'nl'))
		}));
}

/**
 * Korte samenvatting voor een eventkaart: per dag+soort de laagste prijs.
 * @returns {{ label: string, vanafCent: number }[]}
 */
export function soortenOverzicht(tickets) {
	const laagste = new Map();
	for (const t of tickets) {
		const label = ticketLabel(t);
		const huidig = laagste.get(label);
		if (!huidig || t.verkoopprijs_cent < huidig.vanafCent) {
			laagste.set(label, { label, dag: t.dag ?? null, vanafCent: t.verkoopprijs_cent });
		}
	}
	return [...laagste.values()]
		.sort((a, b) => vergelijkDagen(a.dag, b.dag) || a.vanafCent - b.vanafCent)
		.map(({ label, vanafCent }) => ({ label, vanafCent }));
}
