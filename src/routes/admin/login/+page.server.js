// /admin/login – de enige /admin-pagina die je zonder inloggen mag zien.
import { fail, redirect } from '@sveltejs/kit';
import { wachtwoordKlopt, startSessie } from '#lib/server/admin-sessie.js';

// Na het inloggen sturen we je terug naar de pagina waar je heen wilde, maar
// alleen als dat een /admin-pagina is. Anders zou iemand een link kunnen maken
// die na het inloggen naar een andere site doorstuurt (open redirect).
function veiligTerugPad(pad) {
	return typeof pad === 'string' && /^\/admin(\/[a-z0-9\-/]*)?$/.test(pad) ? pad : '/admin';
}

const wacht = (ms) => new Promise((klaar) => setTimeout(klaar, ms));

export function load({ locals, url }) {
	// Al ingelogd? Dan heeft deze pagina geen zin.
	if (locals.isAdmin) {
		redirect(303, veiligTerugPad(url.searchParams.get('terug')));
	}
}

export const actions = {
	default: async ({ request, cookies, url }) => {
		const formulier = await request.formData();

		if (!wachtwoordKlopt(formulier.get('wachtwoord'))) {
			// Een seconde wachten maakt wachtwoorden raden erg traag.
			await wacht(1000);
			console.warn('[admin] mislukte inlogpoging');
			return fail(401, { melding: 'Onjuist wachtwoord.' });
		}

		startSessie(cookies);
		console.log('[admin] ingelogd');

		redirect(303, veiligTerugPad(url.searchParams.get('terug')));
	}
};
