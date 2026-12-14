// /aanvragen – "kunnen jullie tickets regelen voor …?"
// Slaat de aanvraag op en mailt hem naar het contactadres (src/lib/bedrijfsgegevens.js).
import { fail, redirect } from '@sveltejs/kit';
import { BEDRIJFSGEGEVENS } from '#lib/bedrijfsgegevens.js';
import { supabase, controleer } from '#lib/server/supabase.js';
import { schoonEmail, schoonTelefoon, isSpam } from '#lib/server/formulieren.js';
import { verstuurMail, eenvoudigeMailHtml, foutTekst } from '#lib/server/mail.js';
import { isUuid } from '#lib/server/winkelwagen.js';
import { formatDatum, formatLocatie } from '#lib/format.js';
import { vergelijkDagen } from '#lib/ticketgroepen.js';

const amsterdamDatum = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }); // → 2027-06-12

/**
 * Komende, zichtbare events met hun dagen en soorten (uit alle tickets, ook
 * verkochte: je vraagt juist tickets aan als ze op zijn).
 * @returns {Promise<{ id, naam, locatie, datum, datumTekst, opties: { dag: string | null, soorten: string[] }[] }[]>}
 */
async function haalEventsVoorAanvraag() {
	const events = controleer(
		await supabase
			.from('events')
			.select('id, naam, plaats, locatie, datum, tickets (dag, soort)')
			.gte('datum', new Date().toISOString())
			.is('verborgen_op', null)
			.order('datum')
	);
	return events.map((event) => {
		const perDag = new Map();
		for (const { dag, soort } of event.tickets) {
			if (!perDag.has(dag)) perDag.set(dag, new Set());
			perDag.get(dag).add(soort);
		}
		return {
			id: event.id,
			naam: event.naam,
			locatie: formatLocatie(event), // "Zaal, Plaats"
			datum: amsterdamDatum.format(new Date(event.datum)),
			datumTekst: formatDatum(event.datum),
			opties: [...perDag.entries()]
				.sort(([a], [b]) => vergelijkDagen(a, b))
				.map(([dag, soorten]) => ({ dag, soorten: [...soorten].sort((a, b) => a.localeCompare(b, 'nl')) }))
		};
	});
}

export async function load({ url }) {
	return {
		verzonden: url.searchParams.has('verzonden'),
		vandaag: new Date().toISOString().slice(0, 10),
		events: await haalEventsVoorAanvraag()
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
			event_id: String(formulier.get('event_id') ?? '').trim(),
			event_naam: String(formulier.get('event_naam') ?? '').trim(),
			dag: String(formulier.get('dag') ?? '').trim(),
			soort: String(formulier.get('soort') ?? '').trim(),
			datum: String(formulier.get('datum') ?? ''),
			aantal: String(formulier.get('aantal') ?? ''),
			email: String(formulier.get('email') ?? '').trim(),
			telefoon: String(formulier.get('telefoon') ?? '').trim()
		};

		// ── Gekozen uit de lijst? Dan nemen we naam en datum van het event zelf over,
		//    en houden we alleen een dag en soort die echt bij dat event horen.
		const gekozen = isUuid(waarden.event_id)
			? (await haalEventsVoorAanvraag()).find((event) => event.id === waarden.event_id)
			: null;
		if (gekozen) {
			waarden.event_naam = gekozen.naam;
			waarden.datum = gekozen.datum;
			const optie = gekozen.opties.find((o) => (o.dag ?? '') === waarden.dag);
			if (!optie) waarden.dag = '';
			const soorten = waarden.dag ? (optie?.soorten ?? []) : gekozen.opties.flatMap((o) => o.soorten);
			if (!soorten.includes(waarden.soort)) waarden.soort = '';
		} else {
			waarden.event_id = '';
			waarden.dag = '';
			waarden.soort = '';
		}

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
					event_id: gekozen?.id ?? null,
					event_naam: waarden.event_naam,
					dag: waarden.dag || null,
					soort: waarden.soort || null,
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
			// Elk veld op een eigen regel: in de platte tekst én als tabel in de HTML.
			const velden = [
				{ label: 'Event', waarde: `${waarden.event_naam}${gekozen ? ' (staat op de site)' : ''}` },
				...(waarden.dag ? [{ label: 'Dag', waarde: waarden.dag }] : []),
				...(waarden.soort ? [{ label: 'Soort', waarde: waarden.soort }] : []),
				{ label: 'Datum', waarde: waarden.datum },
				{ label: 'Aantal tickets', waarde: String(aantal) },
				{ label: 'E-mail', waarde: email, link: `mailto:${email}` },
				{ label: 'Telefoon', waarde: telefoon || '–', ...(telefoon ? { link: `tel:${telefoon}` } : {}) }
			];
			const regels = velden.map((v) => `${v.label}: ${v.waarde}`);
			await verstuurMail({
				aan: BEDRIJFSGEGEVENS.email,
				antwoordNaar: email, // "Beantwoorden" gaat dan direct naar de aanvrager
				onderwerp: `Nieuwe aanvraag: ${waarden.event_naam} (${waarden.datum})`,
				tekst: ['Er is een nieuwe ticketaanvraag binnengekomen.', '', ...regels, '', 'Zie ook /admin.'].join(
					'\n'
				),
				html: eenvoudigeMailHtml({
					titel: 'Nieuwe ticketaanvraag',
					velden,
					alineas: ['Je kunt deze mail direct beantwoorden; het antwoord gaat naar de aanvrager.']
				})
			});
		} catch (fout) {
			console.error(`[mail] MISLUKT voor aanvraag ${aanvraag.id}: ${foutTekst(fout)}`);
		}

		redirect(303, '/aanvragen?verzonden');
	}
};
