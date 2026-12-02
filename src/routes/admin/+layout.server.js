// De toegang tot /admin wordt geregeld in src/hooks.server.js.
// Hier geven we door of je bent ingelogd (voor de navigatiebalk) en of Mollie
// in test- of LIVE-modus draait (balk bovenaan elke adminpagina).
import { MOLLIE_MODUS } from '#lib/server/mollie.js';

export function load({ locals }) {
	return { isAdmin: locals.isAdmin, mollieModus: MOLLIE_MODUS };
}
