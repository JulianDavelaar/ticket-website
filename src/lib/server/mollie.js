// Mollie-client. Staat in een map `server/`, dus de API-key komt nooit in de browser.
import { createMollieClient } from '@mollie/api-client';
import { MOLLIE_API_KEY } from '$app/env/private';

export const mollie = createMollieClient({ apiKey: MOLLIE_API_KEY });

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
