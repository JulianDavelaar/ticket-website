// Gegevens die op elke pagina nodig zijn: het aantal tickets in de winkelwagen
// (voor de header) en of er net tickets uit de winkelwagen zijn gehaald.
// Contactgegevens staan in src/lib/bedrijfsgegevens.js.
// De winkelwagen zelf is al gelezen en gevalideerd in src/hooks.server.js.

export function load({ locals, url }) {
	// SvelteKit draait een layout-load normaal NIET opnieuw als je naar een andere
	// pagina navigeert. Door url.pathname te lezen doet hij dat wel, zodat de header
	// en de melding altijd de net gevalideerde winkelwagen laten zien.
	url.pathname;

	return {
		aantalInWinkelwagen: locals.winkelwagen.length,
		verwijderdUitWinkelwagen: locals.verwijderdUitWinkelwagen
	};
}
