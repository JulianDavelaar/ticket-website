// Mollie-client. Staat in een map `server/`, dus de API-key komt nooit in de browser.
import { createMollieClient } from '@mollie/api-client';
import { MOLLIE_API_KEY } from '$app/env/private';

export const mollie = createMollieClient({ apiKey: MOLLIE_API_KEY });

/**
 * 'live' = echte betalingen (live_…-key, alleen toegestaan in Vercel-Production),
 * 'test' = testbetalingen (test_…-key). Zie src/env.js en README, "Mollie: test of live".
 * @type {'live' | 'test'}
 */
export const MOLLIE_MODUS = MOLLIE_API_KEY.startsWith('live_') ? 'live' : 'test';

/** Eén regel in de serverlog bij het opstarten, zodat je altijd ziet welke modus actief is. */
export function meldMollieModus() {
	if (MOLLIE_MODUS === 'live') {
		console.warn('[mollie] LET OP: LIVE-modus actief. Betalingen zijn echt geld.');
	} else {
		console.log('[mollie] Testmodus actief (test_…-key): er wordt geen echt geld afgeschreven.');
	}
}

/**
 * Zet centen om naar het bedrag-formaat van Mollie: een string met 2 decimalen.
 * 4950 → "49.50", 5 → "0.05". Rekent alleen met gehele getallen (geen floats).
 * Dit is de ENIGE plek waar we van centen naar euro's gaan richting Mollie.
 */
export function centNaarMollieBedrag(cent) {
	if (!Number.isInteger(cent) || cent < 0) {
		throw new Error(`Ongeldig bedrag in centen: ${cent}`);
	}

	const restCent = cent % 100;
	const euros = (cent - restCent) / 100;

	return `${euros}.${String(restCent).padStart(2, '0')}`;
}
