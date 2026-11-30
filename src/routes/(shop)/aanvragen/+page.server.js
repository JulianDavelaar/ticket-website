// /aanvragen – "kunnen jullie tickets regelen voor …?"
// Slaat de aanvraag op en mailt hem naar het contactadres (src/lib/bedrijfsgegevens.js).
import { fail, redirect } from '@sveltejs/kit';
import { BEDRIJFSGEGEVENS } from '#lib/bedrijfsgegevens.js';
import { supabase, controleer } from '#lib/server/supabase.js';
import { schoonEmail, schoonTelefoon, isSpam } from '#lib/server/formulieren.js';
import { verstuurMail, eenvoudigeMailHtml, foutTekst } from '#lib/server/mail.js';

export function load({ url }) {
	return {
		verzonden: url.searchParams.has('verzonden'),
		vandaag: new Date().toISOString().slice(0, 10)
	};
}

export const actions = {
	default: async ({ request }) => {
		const formulier = await request.formData();

		// Honeypot ingevuld: doen alsof het gelukt is, maar niets opslaan of mailen.
		if (isSpam(formulier)) {
			console.warn('[aanvraag] honeypot ingevuld, genegeerd');
			redirect(303, '/aanvragen?verzonden');
		}

		const waarden = {
			event_naam: String(formulier.get('event_naam') ?? '').trim(),
			datum: String(formulier.get('datum') ?? ''),
			aantal: String(formulier.get('aantal') ?? ''),
			email: String(formulier.get('email') ?? '').trim(),
			telefoon: String(formulier.get('telefoon') ?? '').trim()
		};

		// ── Controleren
		const fouten = {};
		if (waarden.event_naam.length < 2 || waarden.event_naam.length > 200) {
			fouten.event_naam = 'Vul de naam van het event in.';
		}
		const vandaag = new Date().toISOString().slice(0, 10);
		if (!/^\d{4}-\d{2}-\d{2}$/.test(waarden.datum) || Number.isNaN(Date.parse(waarden.datum))) {
			fouten.datum = 'Kies een datum.';
		} else if (waarden.datum < vandaag) {
			fouten.datum = 'Deze datum ligt in het verleden.';
		}
		const aantal = Number(waarden.aantal);
		if (!Number.isInteger(aantal) || aantal < 1 || aantal > 20) {
			fouten.aantal = 'Kies een aantal tussen 1 en 20.';
		}
		const email = schoonEmail(waarden.email);
		if (!email) fouten.email = 'Vul een geldig e-mailadres in.';
		const telefoon = schoonTelefoon(waarden.telefoon);
		if (telefoon === null) fouten.telefoon = 'Dit telefoonnummer klopt niet.';

		if (Object.keys(fouten).length > 0) {
			return fail(400, { fouten, waarden });
		}

		// ── Opslaan (het belangrijkste)
		const aanvraag = controleer(
			await supabase
				.from('aanvragen')
				.insert({
					event_naam: waarden.event_naam,
					datum: waarden.datum,
					aantal,
					email,
					telefoon: telefoon || null
				})
				.select('id')
				.single()
		);
		console.log(`[aanvraag] ${aanvraag.id} opgeslagen`);

		// ── Mail naar jezelf. Mislukt die, dan staat de aanvraag wel in /admin.
		try {
			const regels = [
				`Event: ${waarden.event_naam}`,
				`Datum: ${waarden.datum}`,
				`Aantal tickets: ${aantal}`,
				`E-mail: ${email}`,
				`Telefoon: ${telefoon || '–'}`
			];
			await verstuurMail({
				aan: BEDRIJFSGEGEVENS.email,
				antwoordNaar: email, // "Beantwoorden" gaat dan direct naar de aanvrager
				onderwerp: `Nieuwe aanvraag: ${waarden.event_naam} (${waarden.datum})`,
				tekst: ['Er is een nieuwe ticketaanvraag binnengekomen.', '', ...regels, '', 'Zie ook /admin.'].join(
					'\n'
				),
				html: eenvoudigeMailHtml({
					titel: 'Nieuwe ticketaanvraag',
					alineas: [regels.join('\n'), 'Je kunt deze mail direct beantwoorden; het antwoord gaat naar de aanvrager.']
				})
			});
		} catch (fout) {
			console.error(`[mail] MISLUKT voor aanvraag ${aanvraag.id}: ${foutTekst(fout)}`);
		}

		redirect(303, '/aanvragen?verzonden');
	}
};
