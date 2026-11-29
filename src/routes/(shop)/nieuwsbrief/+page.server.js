// /nieuwsbrief – aanmelden met double opt-in (zie src/lib/server/nieuwsbrief.js)
import { fail, redirect } from '@sveltejs/kit';
import { schoonEmail, schoonTelefoon, isSpam } from '#lib/server/formulieren.js';
import { aanmelden } from '#lib/server/nieuwsbrief.js';
import { foutTekst } from '#lib/server/mail.js';

export function load({ url }) {
	return { aangemeld: url.searchParams.has('aangemeld') };
}

export const actions = {
	default: async ({ request }) => {
		const formulier = await request.formData();

		if (isSpam(formulier)) {
			console.warn('[nieuwsbrief] honeypot ingevuld, genegeerd');
			redirect(303, '/nieuwsbrief?aangemeld');
		}

		const waarden = {
			email: String(formulier.get('email') ?? '').trim(),
			telefoon: String(formulier.get('telefoon') ?? '').trim(),
			perMail: formulier.get('per_mail') === 'ja',
			perWhatsapp: formulier.get('per_whatsapp') === 'ja'
		};

		const fouten = {};
		const email = schoonEmail(waarden.email);
		if (!email) fouten.email = 'Vul een geldig e-mailadres in.';
		const telefoon = schoonTelefoon(waarden.telefoon);
		if (telefoon === null) fouten.telefoon = 'Dit telefoonnummer klopt niet.';
		if (!waarden.perMail && !waarden.perWhatsapp) {
			fouten.kanalen = 'Kies hoe je berichten wilt ontvangen.';
		}
		if (waarden.perWhatsapp && !telefoon) {
			fouten.telefoon = 'Vul je telefoonnummer in voor berichten via WhatsApp/sms.';
		}

		if (Object.keys(fouten).length > 0) {
			return fail(400, { fouten, waarden });
		}

		try {
			// Opgeschoonde email/telefoon ná de ruwe waarden, zodat die winnen.
			const resultaat = await aanmelden({ ...waarden, email, telefoon });
			// Bewust geen verschil in wat de bezoeker ziet (al actief / te snel / verstuurd):
			// zo kan niemand uitzoeken welke adressen al op de lijst staan.
			console.log(`[nieuwsbrief] aanmelding: ${resultaat}`);
		} catch (fout) {
			console.error(`[nieuwsbrief] aanmelden MISLUKT: ${foutTekst(fout)}`);
			return fail(502, {
				waarden,
				fouten: { algemeen: 'Er ging iets mis bij het aanmelden. Probeer het later opnieuw.' }
			});
		}

		redirect(303, '/nieuwsbrief?aangemeld');
	}
};
