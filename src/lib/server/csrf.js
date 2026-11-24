// Bescherming tegen cross-site request forgery (CSRF).
//
// Een andere website kan jouw browser een formulier laten versturen naar deze site
// (bv. naar /admin?/terugbetalen), mét je admin-cookie. Browsers sturen bij zo'n
// verzoek een Origin-header mee met het adres van die andere site. Deze check
// weigert zulke verzoeken.
//
// SvelteKit heeft deze check ingebouwd, maar die kent geen uitzonderingen per pad.
// Mollie's webhook stuurt een formulier ZONDER Origin-header en zou dus geblokkeerd
// worden. Daarom staat de ingebouwde check uit (vite.config.js) en doen we hem hier
// zelf, met precies één uitzondering.

/**
 * Het enige pad dat zonder (juiste) Origin een formulier mag ontvangen.
 * Veilig omdat de webhook niets uit het verzoek vertrouwt behalve het payment-id,
 * en de status altijd zelf bij Mollie ophaalt. Exact pad, geen wildcards.
 */
export const WEBHOOK_PAD = '/api/webhook';

const MUTERENDE_METHODES = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

// Content-types die een gewoon HTML-formulier kan versturen (plus SvelteKit's eigen
// binaire formuliervariant). Dezelfde lijst als de ingebouwde check van SvelteKit 3.
const FORMULIER_TYPES = new Set([
	'application/x-www-form-urlencoded',
	'multipart/form-data',
	'text/plain',
	'application/x-sveltekit-formdata'
]);

/**
 * Is dit een verzoek dat een formulier kan zijn? Ook een verzoek ZONDER content-type
 * telt mee, anders kom je om de check heen door de header weg te laten.
 * Vergelijking is hoofdletterongevoelig: "text/plaiN" is gewoon text/plain.
 */
function isFormulierVerzoek(request) {
	const header = request.headers.get('content-type');
	if (!header) return true;

	const type = header.split(';', 1)[0].trim().toLowerCase();
	return FORMULIER_TYPES.has(type);
}

/**
 * Moet dit verzoek geweigerd worden?
 * @param {Request} request
 * @param {URL} url  de URL van het verzoek (event.url)
 */
export function isCsrfVerboden(request, url) {
	if (!MUTERENDE_METHODES.has(request.method)) return false;
	if (!isFormulierVerzoek(request)) return false;
	if (url.pathname === WEBHOOK_PAD) return false;

	return request.headers.get('origin') !== url.origin;
}
