// /tickets-verkopen – klanten bieden hun tickets aan Ticketmaatje aan (wij kopen in).
// Werkt net als /aanvragen: opslaan in de tabel aanbiedingen (supabase/fase16.sql),
// mailen naar het contactadres (src/lib/bedrijfsgegevens.js) en tonen in /admin.
import { fail, redirect } from '@sveltejs/kit';
import { BEDRIJFSGEGEVENS } from '#lib/bedrijfsgegevens.js';
import { supabase, controleer } from '#lib/server/supabase.js';
import { schoonEmail, schoonTelefoon, isSpam } from '#lib/server/formulieren.js';
import { verstuurMail, eenvoudigeMailHtml, foutTekst } from '#lib/server/mail.js';
import { formatEuro } from '#lib/format.js';

/**
 * Vraagprijs uit het formulier naar centen. Leeg = null (mag, het is optioneel).
 * Toegestaan: "45", "45,50", "45.50", "€ 45". Ongeldig = undefined.
 * @returns {number | null | undefined}
 */
function leesPrijs(waarde) {
	const tekst = String(waarde ?? '')
		.replace(/€|eur(o)?/gi, '')
		.replace(/\s+/g, '')
		.replace(/,-$/, '');
	if (tekst === '') return null;
	if (!/^\d{1,6}([.,]\d{1,2})?$/.test(tekst)) return undefined;
	return Math.round(Number(tekst.replace(',', '.')) * 100);
}

export async function load({ url }) {
	// Komende events op de site, als suggesties in het eventveld (naast bekende-events.js).
	const events = controleer(
		await supabase
			.from('events')
			.select('naam')
			.gte('datum', new Date().toISOString())
			.is('verborgen_op', null)
			.order('datum')
	);
	return {
		verzonden: url.searchParams.has('verzonden'),
		vandaag: new Date().toISOString().slice(0, 10),
		eventNamen: [...new Set(events.map((e) => e.naam))]
	};
}

export const actions = {
	default: async ({ request }) => {
		const formulier = await request.formData();

		// Honeypot ingevuld: doen alsof het gelukt is, maar niets opslaan of mailen.
		if (isSpam(formulier)) {
			console.warn('[aanbieding] honeypot ingevuld, genegeerd');
			redirect(303, '/tickets-verkopen?verzonden');
		}

		const tekst = (veld) => String(formulier.get(veld) ?? '').trim();
		const waarden = {
			event_naam: tekst('event_naam'),
			datum: tekst('datum'),
			aantal: tekst('aantal'),
			soort: tekst('soort'),
			vraagprijs: tekst('vraagprijs'),
			naam: tekst('naam'),
			email: tekst('email'),
			telefoon: tekst('telefoon'),
			opmerking: tekst('opmerking')
		};

		// ── Controleren
		const fouten = {};
		if (waarden.event_naam.length < 2 || waarden.event_naam.length > 200) {
			fouten.event_naam = 'Vul de naam van het event in.';
		}
		const vandaag = new Date().toISOString().slice(0, 10);
		if (!/^\d{4}-\d{2}-\d{2}$/.test(waarden.datum) || Number.isNaN(Date.parse(waarden.datum))) {
			fouten.datum = 'Kies de datum van het event.';
		} else if (waarden.datum < vandaag) {
			fouten.datum = 'Deze datum ligt in het verleden.';
		}
		const aantal = Number(waarden.aantal);
		if (!Number.isInteger(aantal) || aantal < 1 || aantal > 20) {
			fouten.aantal = 'Kies een aantal tussen 1 en 20.';
		}
		if (waarden.soort.length > 100) fouten.soort = 'Houd het kort (max. 100 tekens).';
		const vraagprijsCent = leesPrijs(waarden.vraagprijs);
		if (vraagprijsCent === undefined) fouten.vraagprijs = 'Vul een bedrag in, bijvoorbeeld 45 of 45,50.';
		if (waarden.naam.length < 2 || waarden.naam.length > 100) fouten.naam = 'Vul je naam in.';
		const email = schoonEmail(waarden.email);
		if (!email) fouten.email = 'Vul een geldig e-mailadres in.';
		const telefoon = schoonTelefoon(waarden.telefoon);
		if (telefoon === null) fouten.telefoon = 'Dit telefoonnummer klopt niet.';
		if (waarden.opmerking.length > 1000) fouten.opmerking = 'Je opmerking is te lang (max. 1000 tekens).';

		if (Object.keys(fouten).length > 0) {
			return fail(400, { fouten, waarden });
		}

		// ── Opslaan (het belangrijkste)
		const aanbieding = controleer(
			await supabase
				.from('aanbiedingen')
				.insert({
					event_naam: waarden.event_naam,
					datum: waarden.datum,
					aantal,
					soort: waarden.soort || null,
					vraagprijs_cent: vraagprijsCent,
					naam: waarden.naam,
					email,
					telefoon: telefoon || null,
					opmerking: waarden.opmerking || null
				})
				.select('id')
				.single()
		);
		console.log(`[aanbieding] ${aanbieding.id} opgeslagen`);

		// ── Mail naar jezelf. Mislukt die, dan staat de aanbieding wel in /admin.
		try {
			const velden = [
				{ label: 'Event', waarde: waarden.event_naam },
				{ label: 'Datum', waarde: waarden.datum },
				{ label: 'Aantal tickets', waarde: String(aantal) },
				...(waarden.soort ? [{ label: 'Soort', waarde: waarden.soort }] : []),
				{ label: 'Vraagprijs', waarde: vraagprijsCent === null ? 'Geen, doe een bod' : `${formatEuro(vraagprijsCent)} per ticket` },
				{ label: 'Naam', waarde: waarden.naam },
				{ label: 'E-mail', waarde: email, link: `mailto:${email}` },
				{ label: 'Telefoon', waarde: telefoon || '–', ...(telefoon ? { link: `tel:${telefoon}` } : {}) }
			];
			const regels = velden.map((v) => `${v.label}: ${v.waarde}`);
			await verstuurMail({
				aan: BEDRIJFSGEGEVENS.email,
				antwoordNaar: email, // "Beantwoorden" gaat dan direct naar de verkoper
				onderwerp: `Tickets aangeboden: ${waarden.event_naam} (${waarden.datum}), ${aantal}x`,
				tekst: [
					'Iemand biedt tickets aan.',
					'',
					...regels,
					...(waarden.opmerking ? ['', 'Opmerking:', waarden.opmerking] : []),
					'',
					'Zie ook /admin.'
				].join('\n'),
				html: eenvoudigeMailHtml({
					titel: 'Tickets aangeboden',
					velden,
					alineas: [
						...(waarden.opmerking ? [`Opmerking: ${waarden.opmerking}`] : []),
						'Je kunt deze mail direct beantwoorden; het antwoord gaat naar de verkoper.'
					]
				})
			});
		} catch (fout) {
			console.error(`[mail] MISLUKT voor aanbieding ${aanbieding.id}: ${foutTekst(fout)}`);
		}

		redirect(303, '/tickets-verkopen?verzonden');
	}
};
