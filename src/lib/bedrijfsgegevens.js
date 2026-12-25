// BEDRIJFS- EN BELEIDSGEGEVENS: alles op ÉÉN plek.
//
// Elke pagina (de homepage, /voorwaarden, /privacy, /retour, …) en elke mail leest zijn gegevens uit dit bestand. Pas je hier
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
	bedrijfsnaam: 'Ticketmaatje B.V.', // officiële naam, zoals ingeschreven bij de KvK
	handelsnaam: 'Ticketmaatje', // merknaam: header, footer, paginatitels, mails en afzendernaam
	kvkNummer: '87561492', // KvK-nummer (8 cijfers)
	btwNummer: 'NL003927092B38', // btw-identificatienummer
	adres: 'baarslaan 81', // straat + huisnummer
	postcode: '2215XK', // postcode
	plaats: 'Voorhout', // vestigingsplaats

	// ── Contact ──────────────────────────────────────────────────────────────
	email: 'info@ticketmaatje.nl', // contactadres op de site; antwoorden op mails en nieuwe aanvragen komen hier binnen
	telefoon: '06-83819275', // zoals het op de site moet staan, bv. 06 12 34 56 78
	whatsappNummer: '06-83819275', // voor de WhatsApp-knop en -links
	bereikbaarheid: '24/7', // "We zijn … bereikbaar" bij Contact op de homepage

	// ── Bestellen, leveren en terugbetalen ───────────────────────────────────
	betaalmethode: 'iDEAL', // moet kloppen met wat in je Mollie-dashboard aanstaat
	levertijd: 'meestal binnen 24 uur', // complete tekst, dus mét "meestal binnen": homepage, eventpagina, bevestigingsmail en /voorwaarden
	terugbetaaltermijn: '14 dagen', // "binnen …": op de homepage, eventpagina, /retour en /voorwaarden
	servicekosten: 'geen', // alleen TEKST op /voorwaarden; de app rekent zelf geen servicekosten

	// ── Juridische pagina's ──────────────────────────────────────────────────
	versieVoorwaarden: '[[DATUM VAN DEZE VERSIE]]', // "Versie: …" bovenaan /voorwaarden
	versiePrivacy: '[[DATUM VAN DEZE VERSIE]]', // "Versie: …" bovenaan /privacy
	bewaartermijn: '[[BEWAARTERMIJN – laat nakijken, o.a. fiscale bewaarplicht]]', // hoe lang je bestelgegevens bewaart (/privacy)

	// ── Trustpilot (leeg laten = uit) ────────────────────────────────────────
	// Uitnodigen gebeurt altijd bij ALLE klanten met een geleverde order: Trustpilot
	// verbiedt alleen tevreden klanten uitnodigen. Zie README, "Trustpilot".
	trustpilotUrl: '', // link om een review te schrijven, bv. https://nl.trustpilot.com/evaluate/ticketmaatje.nl (knop in de geleverd-mail en op /bedankt)
	trustpilotProfielUrl: '', // je openbare profiel, bv. https://nl.trustpilot.com/review/ticketmaatje.nl (link onder de widget)
	trustpilotBusinessUnitId: '', // "data-businessunit-id" uit de TrustBox-code in je Trustpilot-dashboard
	trustpilotTemplateId: '', // "data-template-id" van de TrustBox die je kiest (uit dezelfde code)
	trustpilotWidgetHoogte: '240px', // "data-style-height" uit dezelfde code
	toonReviewWidget: false, // true = sectie "Wat klanten zeggen" op de homepage (pas aanzetten als er reviews zijn)

	// ── Teksten ──────────────────────────────────────────────────────────────
	heroTitel: 'Tickets voor uitverkochte events', // grote kop bovenaan de homepage; hier zoeken mensen op in Google
	heroTekst: 'Wij regelen jouw tickets en sturen ze je per mail.', // zin onder die kop
	introductie: '[[KORTE INTRODUCTIE: wie je bent en sinds wanneer, in één of twee zinnen]]' // onder "Waarom Ticketmaatje" op de homepage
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
	// wa.me wil alleen cijfers MET landcode. "06-12345678" of "+31 6 …" wordt dus 31612345678.
	let nummer = String(BEDRIJFSGEGEVENS.whatsappNummer).replace(/\D/g, '');
	if (nummer.startsWith('00')) nummer = nummer.slice(2); // 0031… → 31…
	else if (nummer.startsWith('0')) nummer = '31' + nummer.slice(1); // Nederlands nummer: 06… → 316…
	return `https://wa.me/${nummer}` + (beginTekst ? `?text=${encodeURIComponent(beginTekst)}` : '');
}

/** Welke gegevens zijn nog niet ingevuld? (Voor de waarschuwing in /admin.) */
export function nogInTeVullen() {
	return Object.entries(BEDRIJFSGEGEVENS)
		.filter(([, waarde]) => String(waarde).includes('[['))
		.map(([naam]) => naam);
}

/** Link om een Trustpilot-review te schrijven, of null als die (nog) niet is ingevuld. */
export function trustpilotReviewLink() {
	const url = String(BEDRIJFSGEGEVENS.trustpilotUrl ?? '');
	return ingevuld(url) && url.startsWith('https://') ? url : null;
}

/** Moet de TrustBox op de homepage? Alleen als hij aan staat én volledig is ingesteld. */
export function trustpilotWidgetAan() {
	const w = BEDRIJFSGEGEVENS;
	return w.toonReviewWidget === true && ingevuld(w.trustpilotBusinessUnitId) && ingevuld(w.trustpilotTemplateId);
}
