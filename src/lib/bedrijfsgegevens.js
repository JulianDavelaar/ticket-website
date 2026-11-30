// BEDRIJFS- EN BELEIDSGEGEVENS: alles op ÉÉN plek.
//
// Elke pagina (/contact, /voorwaarden, /privacy, /retour, /hoe-het-werkt, de
// homepage, …) en elke mail leest zijn gegevens uit dit bestand. Pas je hier
// iets aan, dan verandert het overal tegelijk. Zie ook "Bedrijfsgegevens
// aanpassen" bovenaan de README.
//
// Alles tussen [[ en ]] is een PLACEHOLDER die je zelf moet invullen.
// Zolang er nog [[ in dit bestand staat, toont /admin een waarschuwing.
//
// Let op: dit bestand gaat ook naar de browser. Zet hier dus nooit iets geheims
// in (wachtwoorden en API-keys horen in .env).

export const BEDRIJFSGEGEVENS = {
	// ── Bedrijf ──────────────────────────────────────────────────────────────
	bedrijfsnaam: 'Ticketmaatje', // officiële naam, zoals ingeschreven bij de KvK
	handelsnaam: 'Ticketmaatje', // merknaam: header, footer, paginatitels, mails en afzendernaam
	kvkNummer: '87561492', // KvK-nummer (8 cijfers)
	btwNummer: 'NL003927092B38', // btw-identificatienummer
	adres: 'baarslaan 81', // straat + huisnummer
	postcode: '2215XK', // postcode
	plaats: '[[PLAATS]]', // vestigingsplaats

	// ── Contact ──────────────────────────────────────────────────────────────
	email: 'info@ticketmaatje.nl', // contactadres op de site; antwoorden op mails en nieuwe aanvragen komen hier binnen
	telefoon: '[[TELEFOONNUMMER (optioneel; leeg laten = geen telefoonregel op /contact)]]', // zoals het op de site moet staan, bv. 06 12 34 56 78
	whatsappNummer: '[[WHATSAPP-NUMMER, alleen cijfers met landcode, bv. 31612345678 (leeg laten = geen WhatsApp)]]', // voor de WhatsApp-knop en -links
	bereikbaarheid: '[[BEREIKBAARHEID, bv. ma–vr 10:00–18:00, reactie op mail binnen 1 werkdag]]', // op /contact en /hoe-het-werkt

	// ── Bestellen, leveren en terugbetalen ───────────────────────────────────
	betaalmethode: 'iDEAL', // moet kloppen met wat in je Mollie-dashboard aanstaat
	levertijd: '24 uur', // "meestal binnen …": in de bevestigingsmail, /hoe-het-werkt en /voorwaarden
	terugbetaaltermijn: '[[TERMIJN, bv. 14 dagen]]', // "binnen …": op /retour, /hoe-het-werkt en /voorwaarden
	servicekosten: 'geen', // alleen TEKST op /voorwaarden; de app rekent zelf geen servicekosten

	// ── Juridische pagina's ──────────────────────────────────────────────────
	versieVoorwaarden: '[[DATUM VAN DEZE VERSIE]]', // "Versie: …" bovenaan /voorwaarden
	versiePrivacy: '[[DATUM VAN DEZE VERSIE]]', // "Versie: …" bovenaan /privacy
	bewaartermijn: '[[BEWAARTERMIJN – laat nakijken, o.a. fiscale bewaarplicht]]', // hoe lang je bestelgegevens bewaart (/privacy)

	// ── Teksten ──────────────────────────────────────────────────────────────
	heroTitel: 'Tickets voor uitverkochte events', // grote kop bovenaan de homepage
	heroTekst: 'We regelen tickets via ons netwerk en sturen ze je per mail.', // zin onder die kop
	introductie: '[[KORTE INTRODUCTIE: wie je bent en sinds wanneer, in één of twee zinnen]]' // onder "Wie we zijn" op /hoe-het-werkt
};

/** "2215XK Plaats", voor adresregels. */
export const postcodeEnPlaats = `${BEDRIJFSGEGEVENS.postcode} ${BEDRIJFSGEGEVENS.plaats}`.trim();

/** Is dit veld echt ingevuld (niet leeg en geen [[placeholder]])? */
export function ingevuld(waarde) {
	return Boolean(waarde) && !String(waarde).includes('[[');
}

/**
 * Link naar een WhatsApp-gesprek, of null als er (nog) geen nummer is.
 * Dan verschijnen de WhatsApp-knop en -links ook niet.
 */
export function whatsappLink(beginTekst = '') {
	if (!ingevuld(BEDRIJFSGEGEVENS.whatsappNummer)) return null;
	const nummer = String(BEDRIJFSGEGEVENS.whatsappNummer).replace(/\D/g, '');
	return `https://wa.me/${nummer}` + (beginTekst ? `?text=${encodeURIComponent(beginTekst)}` : '');
}

/** Welke gegevens zijn nog niet ingevuld? (Voor de waarschuwing in /admin.) */
export function nogInTeVullen() {
	return Object.entries(BEDRIJFSGEGEVENS)
		.filter(([, waarde]) => String(waarde).includes('[['))
		.map(([naam]) => naam);
}
