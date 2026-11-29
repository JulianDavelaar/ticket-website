// Bedrijfsgegevens: op ÉÉN plek, zodat de pagina's (/contact, /voorwaarden, …)
// en de bevestigingsmail altijd hetzelfde tonen.
//
// Alles tussen [[ en ]] is een PLACEHOLDER die je zelf moet invullen.
// Zolang er nog [[ in dit bestand staat, toont /admin een waarschuwing.
//
// Het contact-e-mailadres staat hier NIET: dat is MAIL_ANTWOORD_NAAR uit .env,
// zodat de mail en /contact altijd hetzelfde adres gebruiken.

export const WINKELGEGEVENS = {
	// Naam zoals bezoekers hem zien (staat ook bovenaan de site)
	winkelnaam: 'Ticketdoorverkoop',

	// Hero bovenaan de homepage: korte belofte. Gebaseerd op je eigen omschrijving;
	// pas gerust aan, maar beloof niets wat niet in de voorwaarden staat.
	heroTitel: 'Tickets voor uitverkochte events',
	heroTekst: 'We regelen tickets via ons netwerk en sturen ze je per mail.',

	// Officiële gegevens
	bedrijfsnaam: '[[BEDRIJFSNAAM]]', // zoals ingeschreven bij de KvK
	adres: '[[ADRES]]', // straat + huisnummer
	postcodeEnPlaats: '[[POSTCODE EN PLAATS]]',
	kvkNummer: '[[KVK-NUMMER]]',
	btwNummer: '[[BTW-NUMMER]]',
	telefoon: '[[TELEFOONNUMMER (optioneel; anders deze regel leeg laten)]]',

	// Levering: hoe snel stuur je tickets meestal na betaling? Bv. "24 uur".
	// Staat in de bevestigingsmail ("meestal binnen …") en in de voorwaarden.
	levertijd: '[[LEVERTIJD]]'
};

/** Welke gegevens zijn nog niet ingevuld? (Voor de waarschuwing in /admin.) */
export function nogInTeVullen() {
	return Object.entries(WINKELGEGEVENS)
		.filter(([, waarde]) => String(waarde).includes('[['))
		.map(([naam]) => naam);
}
