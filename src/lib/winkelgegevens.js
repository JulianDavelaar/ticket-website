// Bedrijfsgegevens: op ÉÉN plek, zodat de pagina's (/contact, /voorwaarden, …)
// en de bevestigingsmail altijd hetzelfde tonen.
//
// Alles tussen [[ en ]] is een PLACEHOLDER die je zelf moet invullen.
// Zolang er nog [[ in dit bestand staat, toont /admin een waarschuwing.
//
// Het contact-e-mailadres staat hier NIET: dat is MAIL_ANTWOORD_NAAR uit .env,
// zodat de mail en /contact altijd hetzelfde adres gebruiken.

export const WINKELGEGEVENS = {
	// Merknaam: de ENIGE plek waar die staat. Wordt gebruikt in de header, footer,
	// paginatitels, alle mails (ook als afzendernaam) en de vertrouwensbalk.
	winkelnaam: 'Ticketmaatje',

	// Hero bovenaan de homepage: korte belofte. Gebaseerd op je eigen omschrijving;
	// pas gerust aan, maar beloof niets wat niet in de voorwaarden staat.
	heroTitel: 'Tickets voor uitverkochte events',
	heroTekst: 'We regelen tickets via ons netwerk en sturen ze je per mail.',

	// Officiële gegevens
	bedrijfsnaam: 'Ticketmaatje', // zoals ingeschreven bij de KvK
	adres: 'baarslaan 81', // straat + huisnummer
	postcodeEnPlaats: '2215XK',
	kvkNummer: '87561492',
	btwNummer: 'NL003927092B38',
	telefoon: '[[TELEFOONNUMMER (optioneel; anders deze regel leeg laten)]]',

	// Levering: hoe snel stuur je tickets meestal na betaling? Bv. "24 uur".
	// Staat in de bevestigingsmail ("meestal binnen …") en in de voorwaarden.
	levertijd: '24 uur'
};

/** Welke gegevens zijn nog niet ingevuld? (Voor de waarschuwing in /admin.) */
export function nogInTeVullen() {
	return Object.entries(WINKELGEGEVENS)
		.filter(([, waarde]) => String(waarde).includes('[['))
		.map(([naam]) => naam);
}
