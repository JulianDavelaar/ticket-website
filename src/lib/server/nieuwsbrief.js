// Nieuwsbrief: aanmelden met double opt-in, bevestigen en uitschrijven.
//
// - Aanmelden zet een rij klaar en stuurt een bevestigingsmail met twee links
//   (bevestigen en uitschrijven). Pas na bevestigen is iemand actief.
// - Actief = bevestigd_op gevuld én uitgeschreven_op leeg.
// - Per kanaal (mail / WhatsApp-sms) slaan we het tijdstip van toestemming op.
//
// Het antwoord aan de bezoeker is bij aanmelden altijd hetzelfde ("check je mail"),
// zodat niemand kan uitzoeken welke adressen al op de lijst staan.
import { randomBytes } from 'node:crypto';
import { fail } from '@sveltejs/kit';
import { supabase, controleer } from './supabase.js';
import { schoonEmail, schoonTelefoon, isSpam } from './formulieren.js';
import { verstuurMail, eenvoudigeMailHtml, foutTekst } from './mail.js';
import { BASE_URL } from './base-url.js';
import { BEDRIJFSGEGEVENS } from '#lib/bedrijfsgegevens.js';

/** Hoogstens één bevestigingsmail per adres per zoveel minuten (tegen mailbommen). */
const MINUTEN_TUSSEN_MAILS = 10;
/** Hoe lang een bevestigingslink geldig is. */
const DAGEN_GELDIG = 7;

const nieuwToken = () => randomBytes(24).toString('base64url');
const isActief = (rij) => rij.bevestigd_op && !rij.uitgeschreven_op;

/**
 * Aanmelden. Verstuurt de bevestigingsmail als dat nodig en toegestaan is.
 * @param {{ email: string, telefoon: string, perMail: boolean, perWhatsapp: boolean }} gegevens
 * @returns {Promise<'mail_verstuurd' | 'al_actief' | 'te_snel'>}
 * @throws bij een database- of mailfout
 */
export async function aanmelden({ email, telefoon, perMail, perWhatsapp }) {
	const nu = new Date();
	const toestemming = {
		telefoon: telefoon || null,
		toestemming_mail_op: perMail ? nu.toISOString() : null,
		toestemming_whatsapp_op: perWhatsapp ? nu.toISOString() : null
	};

	const bestaand = controleer(
		await supabase.from('nieuwsbrief').select('*').eq('email', email).maybeSingle()
	);

	let rij;
	if (!bestaand) {
		rij = controleer(
			await supabase
				.from('nieuwsbrief')
				.insert({
					email,
					...toestemming,
					bevestig_token: nieuwToken(),
					uitschrijf_token: nieuwToken(),
					bevestigingsmail_op: nu.toISOString()
				})
				.select('*')
				.single()
		);
	} else {
		// Al actief: niets veranderen (anders kan iemand andermans voorkeuren wijzigen).
		if (isActief(bestaand)) return 'al_actief';

		const laatsteMail = bestaand.bevestigingsmail_op ? new Date(bestaand.bevestigingsmail_op) : null;
		if (laatsteMail && nu - laatsteMail < MINUTEN_TUSSEN_MAILS * 60_000) return 'te_snel';

		rij = controleer(
			await supabase
				.from('nieuwsbrief')
				.update({ ...toestemming, bevestig_token: nieuwToken(), bevestigingsmail_op: nu.toISOString() })
				.eq('id', bestaand.id)
				.select('*')
				.single()
		);
	}

	await stuurBevestigingsmail(rij);
	return 'mail_verstuurd';
}

async function stuurBevestigingsmail(rij) {
	const kanalen = [
		rij.toestemming_mail_op ? 'per e-mail' : null,
		rij.toestemming_whatsapp_op ? `per WhatsApp/sms (${rij.telefoon})` : null
	].filter(Boolean);

	const bevestigUrl = `${BASE_URL}/nieuwsbrief/bevestigen?token=${rij.bevestig_token}`;
	const uitschrijfUrl = `${BASE_URL}/nieuwsbrief/uitschrijven?token=${rij.uitschrijf_token}`;
	const naam = BEDRIJFSGEGEVENS.handelsnaam;

	const alineas = [
		`Je hebt je aangemeld voor de nieuwsbrief van ${naam}: ${kanalen.join(' en ')}.`,
		`Bevestig je aanmelding via de link hieronder. Pas daarna ontvang je berichten. De link is ${DAGEN_GELDIG} dagen geldig.`,
		'Heb je je niet aangemeld? Dan kun je deze mail negeren: je ontvangt dan niets.'
	];

	await verstuurMail({
		aan: rij.email,
		onderwerp: `Bevestig je aanmelding voor de nieuwsbrief van ${naam}`,
		tekst: [
			...alineas,
			`Aanmelding bevestigen: ${bevestigUrl}`,
			`Toch geen berichten? Uitschrijven: ${uitschrijfUrl}`
		].join('\n\n'),
		html: eenvoudigeMailHtml({
			titel: 'Bevestig je aanmelding',
			alineas,
			links: [
				{ tekst: 'Aanmelding bevestigen', url: bevestigUrl },
				{ tekst: 'Toch geen berichten? Uitschrijven', url: uitschrijfUrl }
			]
		})
	});
	console.log(`[nieuwsbrief] bevestigingsmail verstuurd (aanmelding ${rij.id})`);
}

/**
 * Zoekt een aanmelding bij een token, zonder iets te wijzigen.
 * (Een GET op de link verandert bewust niets: spamscanners van mailprogramma's
 * openen links automatisch. Pas de knop op de pagina doet de wijziging.)
 * @param {'bevestig_token' | 'uitschrijf_token'} soort
 */
export async function zoekBijToken(soort, token) {
	if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
	return controleer(await supabase.from('nieuwsbrief').select('*').eq(soort, token).maybeSingle());
}

/** @returns {Promise<'bevestigd' | 'al_bevestigd' | 'verlopen' | 'ongeldig'>} */
export async function bevestig(token) {
	const rij = await zoekBijToken('bevestig_token', token);
	if (!rij) return 'ongeldig';
	if (isActief(rij)) return 'al_bevestigd';

	const verstuurd = new Date(rij.bevestigingsmail_op ?? rij.aangemaakt_op);
	if (Date.now() - verstuurd > DAGEN_GELDIG * 24 * 60 * 60_000) return 'verlopen';

	controleer(
		await supabase
			.from('nieuwsbrief')
			.update({ bevestigd_op: new Date().toISOString(), uitgeschreven_op: null })
			.eq('id', rij.id)
	);
	console.log(`[nieuwsbrief] aanmelding ${rij.id} bevestigd`);
	return 'bevestigd';
}

/** @returns {Promise<'uitgeschreven' | 'al_uitgeschreven' | 'ongeldig'>} */
export async function uitschrijven(token) {
	const rij = await zoekBijToken('uitschrijf_token', token);
	if (!rij) return 'ongeldig';
	if (rij.uitgeschreven_op) return 'al_uitgeschreven';

	controleer(
		await supabase
			.from('nieuwsbrief')
			.update({ uitgeschreven_op: new Date().toISOString() })
			.eq('id', rij.id)
	);
	console.log(`[nieuwsbrief] aanmelding ${rij.id} uitgeschreven`);
	return 'uitgeschreven';
}

/** Tellingen voor /admin. */
export async function nieuwsbriefTellingen() {
	const tel = async (bouw) => {
		const { count, error } = await bouw(
			supabase.from('nieuwsbrief').select('id', { count: 'exact', head: true })
		);
		if (error) throw error;
		return count ?? 0;
	};
	const actief = (q) => q.not('bevestigd_op', 'is', null).is('uitgeschreven_op', null);

	const [totaal, perMail, perWhatsapp, wachtend] = await Promise.all([
		tel((q) => actief(q)),
		tel((q) => actief(q).not('toestemming_mail_op', 'is', null)),
		tel((q) => actief(q).not('toestemming_whatsapp_op', 'is', null)),
		tel((q) => q.is('bevestigd_op', null))
	]);
	return { totaal, perMail, perWhatsapp, wachtend };
}

/** Form action van het aanmeldformulier (homepage en popup). Het resultaat staat onder `nieuwsbrief`. */
export async function verwerkAanmelding({ request }) {
	const formulier = await request.formData();

	if (isSpam(formulier)) {
		console.warn('[nieuwsbrief] honeypot ingevuld, genegeerd');
		return { nieuwsbrief: { aangemeld: true } };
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
		return fail(400, { nieuwsbrief: { fouten, waarden } });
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
			nieuwsbrief: {
				waarden,
				fouten: { algemeen: 'Er ging iets mis bij het aanmelden. Probeer het later opnieuw.' }
			}
		});
	}

	return { nieuwsbrief: { aangemeld: true } };
}
