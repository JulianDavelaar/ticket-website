// Gegevens die op elke pagina nodig zijn: het aantal tickets in de winkelwagen
// (voor de header), of er net tickets uit de winkelwagen zijn gehaald, en het
// contactadres (voor /contact, /privacy, /retour en /voorwaarden).
// De winkelwagen zelf is al gelezen en gevalideerd in src/hooks.server.js.
import { MAIL_ANTWOORD_NAAR } from '$app/env/private';

// "Naam <adres>" → alleen het adres
const contactEmail = MAIL_ANTWOORD_NAAR.match(/<([^>]+)>\s*$/)?.[1] ?? MAIL_ANTWOORD_NAAR;

export function load({ locals, url }) {
	// SvelteKit draait een layout-load normaal NIET opnieuw als je naar een andere
	// pagina navigeert. Door url.pathname te lezen doet hij dat wel, zodat de header
	// en de melding altijd de net gevalideerde winkelwagen laten zien.
	url.pathname;

	return {
		aantalInWinkelwagen: locals.winkelwagen.length,
		verwijderdUitWinkelwagen: locals.verwijderdUitWinkelwagen,
		// Bewust het adres uit .env (MAIL_ANTWOORD_NAAR): zo staat op de site en in
		// de bevestigingsmail altijd hetzelfde contactadres.
		contactEmail
	};
}
