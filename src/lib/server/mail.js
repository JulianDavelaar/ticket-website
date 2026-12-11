// Bevestigingsmail na een geslaagde betaling, verstuurd via Resend (resend.com).
//
// stuurBevestiging(orderId) is idempotent:
//   - staat orders.email_verzonden_op al ingevuld → er gaat niets de deur uit;
//   - het tijdstip wordt pas ná een geslaagde verzending opgeslagen.
//
// De webhook gebruikt stuurBevestigingVeilig(): die gooit nooit een fout, zodat
// een mislukte mail nooit de (al verwerkte) betaling laat falen.
import { RESEND_API_KEY, MAIL_VAN } from '$app/env/private';
import { supabase, controleer } from './supabase.js';
import { BASE_URL } from './base-url.js';
import { BEDRIJFSGEGEVENS, postcodeEnPlaats, trustpilotReviewLink } from '#lib/bedrijfsgegevens.js';
import { formatEuro, formatDatum, formatLocatie } from '#lib/format.js';
// Het logo zit als bijlage ín de mail (zie LOGO_BIJLAGE), niet als link naar de
// site: zo laadt het altijd, ook als mail-apps externe afbeeldingen blokkeren of
// de site-URL (BASE_URL) niet publiek bereikbaar is. ?inline = base64-data-URL.
import mailLogoDataUrl from '../../../static/mail-logo.png?inline';

const RESEND_URL = 'https://api.resend.com/emails';

/** Id waarmee de HTML naar het ingesloten logo verwijst: <img src="cid:…">. */
const LOGO_CID = 'ticketmaatje-logo';
const LOGO_BIJLAGE = {
	filename: 'logo.png',
	content: mailLogoDataUrl.slice(mailLogoDataUrl.indexOf(',') + 1),
	content_type: 'image/png',
	content_id: LOGO_CID
};

/** Fout van Resend (of het netwerk), met de melding die we aan de admin tonen. */
export class MailFout extends Error {}

/**
 * Afzender van alle mails. Staat in MAIL_VAN alleen een adres, dan zetten we de
 * merknaam ervoor ("Ticketmaatje <tickets@…>"), zodat ontvangers de naam zien.
 * Staat er al een naam in MAIL_VAN ("Naam <adres>"), dan gebruiken we die.
 */
function afzender() {
	return MAIL_VAN.includes('<') ? MAIL_VAN : `${BEDRIJFSGEGEVENS.handelsnaam} <${MAIL_VAN}>`;
}

/**
 * Verstuurt één mail via Resend. Gebruikt door de bevestigingsmail, de
 * aanvragen en de nieuwsbrief.
 * @param {{ aan: string, onderwerp: string, tekst: string, html: string,
 *           antwoordNaar?: string, idempotencyKey?: string }} mail
 *   antwoordNaar: waar antwoorden heen gaan (standaard het contactadres uit bedrijfsgegevens.js)
 * @returns {Promise<string | undefined>} het id van de mail bij Resend
 * @throws {MailFout}
 */
export async function verstuurMail({ aan, onderwerp, tekst, html, antwoordNaar, idempotencyKey }) {
	let antwoord;
	try {
		antwoord = await fetch(RESEND_URL, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${RESEND_API_KEY}`,
				'Content-Type': 'application/json',
				...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {})
			},
			body: JSON.stringify({
				from: afzender(),
				to: [aan],
				reply_to: antwoordNaar ?? BEDRIJFSGEGEVENS.email,
				subject: onderwerp,
				text: tekst,
				html,
				// Logo alleen meesturen als de HTML het gebruikt (alle mails met mailKop()).
				...(html?.includes(`cid:${LOGO_CID}`) ? { attachments: [LOGO_BIJLAGE] } : {})
			}),
			signal: AbortSignal.timeout(10_000)
		});
	} catch (fout) {
		throw new MailFout(`Resend niet bereikbaar: ${fout.message}`);
	}

	if (!antwoord.ok) {
		const inhoud = await antwoord.json().catch(() => ({}));
		throw new MailFout(`Resend weigerde de mail (${antwoord.status}): ${inhoud.message ?? 'onbekende fout'}`);
	}

	const { id } = await antwoord.json().catch(() => ({}));
	return id;
}

// Huisstijl van de mails. Vaste kleuren (mail-apps kennen geen CSS-variabelen):
// gelijk houden met src/thema.css.
const MAIL = { merk: '#1b2a6b', tekst: '#15182b', zacht: '#545a73', rand: '#dde2ef', achtergrond: '#f5f7fc' };

/**
 * Kop met het logo als PNG (mail-apps tonen geen SVG). Het logo is ingesloten
 * als bijlage (cid:), zie LOGO_BIJLAGE. Een tabel, omdat mail-apps (Outlook)
 * flexbox en vertical-align op <p> slecht ondersteunen.
 */
function mailKop() {
	const e = escapeHtml;
	return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;border-collapse:collapse;"><tr>
<td style="padding:0 10px 0 0;vertical-align:middle;"><img src="cid:${LOGO_CID}" width="48" height="48" alt="${e(BEDRIJFSGEGEVENS.handelsnaam)}" style="display:block;width:48px;height:48px;border:0;"></td>
<td style="vertical-align:middle;font-size:18px;font-weight:bold;color:${MAIL.merk};">${e(BEDRIJFSGEGEVENS.handelsnaam)}</td>
</tr></table>`;
}

/**
 * Gegevens als nette lijst: label links, waarde rechts, elk veld op een eigen
 * regel. Een tabel, omdat dat in alle mail-apps werkt (white-space/regeleindes
 * in een <p> worden door sommige apps genegeerd, dan staat alles achter elkaar).
 * @param {{ label: string, waarde: string, link?: string }[]} velden
 */
function veldenTabel(velden) {
	const e = escapeHtml;
	const rijen = velden
		.map(
			(v) => `<tr>
<td width="1%" style="padding:6px 16px 6px 0;vertical-align:top;white-space:nowrap;width:1%;color:${MAIL.zacht};border-bottom:1px solid ${MAIL.rand};">${e(v.label)}</td>
<td style="padding:6px 0;vertical-align:top;font-weight:bold;border-bottom:1px solid ${MAIL.rand};">${v.link ? `<a href="${e(v.link)}">${e(v.waarde)}</a>` : e(v.waarde)}</td>
</tr>`
		)
		.join('\n');
	return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin:0 0 16px;">
${rijen}
</table>`;
}

/**
 * Eenvoudige HTML-opmaak voor korte mails (aanvraag, nieuwsbrief): een kader met
 * een kop, eventueel een lijst met gegevens (`velden`, elk op een eigen regel)
 * en alinea's. Alle tekst wordt ge-escaped; `links` worden knoppen.
 * @param {{ titel: string, velden?: { label: string, waarde: string, link?: string }[],
 *           alineas?: string[], links?: { tekst: string, url: string }[] }} inhoud
 */
export function eenvoudigeMailHtml({ titel, velden = [], alineas = [], links = [] }) {
	const e = escapeHtml;
	return `<!doctype html>
<html lang="nl">
<body style="margin:0;padding:24px;background:${MAIL.achtergrond};font-family:Arial,Helvetica,sans-serif;color:${MAIL.tekst};line-height:1.5;">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid ${MAIL.rand};border-radius:12px;padding:24px;">
${mailKop()}
<h1 style="font-size:20px;margin:0 0 16px;color:${MAIL.merk};">${e(titel)}</h1>
${velden.length ? veldenTabel(velden) : ''}
${alineas.map((a) => `<p style="white-space:pre-line;">${e(a)}</p>`).join('\n')}
${links.map((l) => `<p><a href="${e(l.url)}">${e(l.tekst)}</a></p>`).join('\n')}
<p style="color:${MAIL.zacht};font-size:12px;border-top:1px solid ${MAIL.rand};padding-top:12px;margin-bottom:0;">${e(BEDRIJFSGEGEVENS.handelsnaam)}</p>
</div>
</body>
</html>`;
}

/**
 * Verstuurt de bevestigingsmail voor een order, als dat nog niet gebeurd is.
 * @param {string} orderId
 * @param {{ idempotencyKey?: string }} [opties]
 *   idempotencyKey: alleen meegeven vanuit de webhook. Stuurt Mollie twee webhooks
 *   tegelijk, dan verstuurt Resend met dezelfde key maar één mail.
 * @returns {Promise<{ resultaat: 'verstuurd' | 'al_verstuurd' | 'niet_betaald' | 'onbekende_order', waarschuwing?: string }>}
 * @throws {MailFout} als Resend de mail weigert of niet bereikbaar is
 */
export async function stuurBevestiging(orderId, { idempotencyKey } = {}) {
	const order = controleer(
		await supabase
			.from('orders')
			.select(
				'id, ordernummer, email, status, bedrag_cent, email_verzonden_op, order_tickets (ticket:tickets (type, order_id, event:events (naam, datum, plaats, locatie)))'
			)
			.eq('id', orderId)
			.maybeSingle()
	);

	if (!order) return { resultaat: 'onbekende_order' };
	if (order.email_verzonden_op) return { resultaat: 'al_verstuurd' };
	if (order.status !== 'betaald' && order.status !== 'geleverd') return { resultaat: 'niet_betaald' };

	const mail = bouwBevestigingsmail(order);

	// ── Versturen (gooit MailFout als het niet lukt)
	const resendId = await verstuurMail({
		aan: order.email,
		onderwerp: mail.onderwerp,
		tekst: mail.tekst,
		html: mail.html,
		idempotencyKey
	});
	console.log(`[mail] bevestiging voor order ${order.id} verstuurd (Resend ${resendId ?? '?'})`);

	// ── Pas NU het tijdstip opslaan. Lukt dat niet, dan is de mail wél weg:
	// geen fout gooien (anders zou iemand hem opnieuw sturen), maar wel melden.
	const { error: dbFout } = await supabase
		.from('orders')
		.update({ email_verzonden_op: new Date().toISOString() })
		.eq('id', order.id)
		.is('email_verzonden_op', null);

	if (dbFout) {
		console.error(
			`[mail] LET OP: mail voor order ${order.id} is verstuurd, maar email_verzonden_op kon niet worden opgeslagen`,
			dbFout
		);
		return {
			resultaat: 'verstuurd',
			waarschuwing: 'De mail is verstuurd, maar het tijdstip kon niet worden opgeslagen.'
		};
	}

	return { resultaat: 'verstuurd' };
}

/**
 * Voor de webhook: verstuurt de bevestiging, maar gooit NOOIT een fout.
 * De betaling is op dit moment al verwerkt; een mislukte mail is jammer, maar
 * mag Mollie niet laten denken dat de webhook mislukt is. In /admin zie je
 * welke orders geen mail kregen, met een knop om hem opnieuw te sturen.
 */
export async function stuurBevestigingVeilig(orderId) {
	try {
		const { resultaat, waarschuwing } = await stuurBevestiging(orderId, {
			idempotencyKey: `bevestiging-${orderId}`
		});
		if (resultaat === 'al_verstuurd') {
			console.log(`[mail] order ${orderId}: bevestiging was al verstuurd, niets gedaan`);
		} else if (resultaat !== 'verstuurd') {
			console.warn(`[mail] order ${orderId}: geen mail verstuurd (${resultaat})`);
		}
		if (waarschuwing) console.warn(`[mail] order ${orderId}: ${waarschuwing}`);
	} catch (fout) {
		console.error(`[mail] MISLUKT voor order ${orderId}: ${foutTekst(fout)}`);
	}
}

/**
 * Verstuurt de "geleverd"-mail ("Je tickets zijn verstuurd", met de Trustpilot-knop),
 * als dat nog niet gebeurd is. Gaat naar ELKE order op 'geleverd', zonder selectie:
 * Trustpilot verbiedt alleen tevreden klanten uitnodigen.
 * @param {string} orderId
 * @param {{ idempotencyKey?: string }} [opties]
 * @returns {Promise<{ resultaat: 'verstuurd' | 'al_verstuurd' | 'niet_geleverd' | 'onbekende_order', waarschuwing?: string }>}
 * @throws {MailFout} als Resend de mail weigert of niet bereikbaar is
 */
export async function stuurGeleverdMail(orderId, { idempotencyKey } = {}) {
	const order = controleer(
		await supabase
			.from('orders')
			.select(
				'id, ordernummer, email, status, geleverd_mail_op, order_tickets (ticket:tickets (type, order_id, event:events (naam, datum, plaats, locatie)))'
			)
			.eq('id', orderId)
			.maybeSingle()
	);

	if (!order) return { resultaat: 'onbekende_order' };
	if (order.geleverd_mail_op) return { resultaat: 'al_verstuurd' };
	if (order.status !== 'geleverd') return { resultaat: 'niet_geleverd' };

	const mail = bouwGeleverdMail(order);
	const resendId = await verstuurMail({
		aan: order.email,
		onderwerp: mail.onderwerp,
		tekst: mail.tekst,
		html: mail.html,
		idempotencyKey
	});
	console.log(`[mail] geleverd-mail voor order ${order.id} verstuurd (Resend ${resendId ?? '?'})`);

	const { error: dbFout } = await supabase
		.from('orders')
		.update({ geleverd_mail_op: new Date().toISOString() })
		.eq('id', order.id)
		.is('geleverd_mail_op', null);

	if (dbFout) {
		console.error(
			`[mail] LET OP: geleverd-mail voor order ${order.id} is verstuurd, maar geleverd_mail_op kon niet worden opgeslagen`,
			dbFout
		);
		return { resultaat: 'verstuurd', waarschuwing: 'De mail is verstuurd, maar het tijdstip kon niet worden opgeslagen.' };
	}
	return { resultaat: 'verstuurd' };
}

/**
 * Leesbare tekst van een fout. Een SvelteKit-fout (bv. uit controleer() bij een
 * databasefout) heeft zijn tekst in body.message in plaats van message.
 */
export function foutTekst(fout) {
	return fout?.message ?? fout?.body?.message ?? String(fout);
}

// ── Inhoud van de mail ────────────────────────────────────────────────────

/** Maakt onderwerp, platte tekst en HTML van de bevestigingsmail. */
export function bouwBevestigingsmail(order) {
	const w = BEDRIJFSGEGEVENS;
	// Het leesbare ordernummer (TM-…). De link naar de bestelling gebruikt het uuid.
	const nummer = order.ordernummer;
	const bedrag = formatEuro(order.bedrag_cent);
	const bestelLink = `${BASE_URL}/bedankt/${order.id}`;

	const regels = order.order_tickets.map(({ ticket }) => ({
		event: ticket.event.naam,
		type: ticket.type,
		wanneerWaar: `${formatDatum(ticket.event.datum)}, ${formatLocatie(ticket.event)}`,
		// Na een late betaling kan een ticket al aan iemand anders gegeven zijn (zie fase2.sql)
		leverbaar: ticket.order_id === order.id
	}));
	const nietLeverbaar = regels.filter((r) => !r.leverbaar).length;

	const onderwerp = `Betaling ontvangen – bestelling ${nummer}`;

	const levering = `Je tickets sturen we handmatig naar dit e-mailadres, meestal binnen ${w.levertijd}. Daarvoor krijg je een tweede e-mail. Deze mail is alleen de bevestiging van je betaling, geen toegangsbewijs.`;
	// Wettelijk verplicht, maar rustig: één korte regel onderaan (volledige uitleg in /faq en /voorwaarden).
	const disclaimer = 'Goed om te weten: doorverkochte tickets kunnen door de organisator ongeldig worden verklaard.';
	const probleem =
		nietLeverbaar > 0
			? `${nietLeverbaar} ticket(s) uit je bestelling bleken niet meer beschikbaar. We nemen hierover contact met je op en betalen het verschil terug.`
			: null;

	const tekst = [
		'Hallo,',
		'',
		`Bedankt voor je bestelling bij ${w.handelsnaam}. We hebben je betaling van ${bedrag} ontvangen.`,
		'',
		`Je bestelling (ordernummer ${nummer}):`,
		...regels.map(
			(r) => `- ${r.event} – ${r.type}${r.leverbaar ? '' : ' (niet beschikbaar)'}\n  ${r.wanneerWaar}`
		),
		'',
		...(probleem ? [probleem, ''] : []),
		'Hoe gaat het verder?',
		levering,
		'',
		`Vragen? Beantwoord deze mail of mail naar ${w.email}. Vermeld je ordernummer (${nummer}).`,
		'',
		`Je bestelling bekijken: ${bestelLink}`,
		'',
		'Met vriendelijke groet,',
		w.handelsnaam,
		'',
		disclaimer,
		`${w.bedrijfsnaam} · KvK ${w.kvkNummer}`
	].join('\n');

	const e = escapeHtml;
	const html = `<!doctype html>
<html lang="nl">
<body style="margin:0;padding:24px;background:${MAIL.achtergrond};font-family:Arial,Helvetica,sans-serif;color:${MAIL.tekst};line-height:1.5;">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid ${MAIL.rand};border-radius:12px;padding:24px;">
${mailKop()}
<h1 style="font-size:20px;margin:0 0 16px;color:${MAIL.merk};">Betaling ontvangen</h1>
<p>Hallo,</p>
<p>Bedankt voor je bestelling bij ${e(w.handelsnaam)}. We hebben je betaling van <strong>${e(bedrag)}</strong> ontvangen.</p>
<p style="margin-bottom:4px;"><strong>Je bestelling</strong><br><span style="color:${MAIL.zacht};font-size:13px;">Ordernummer: ${e(nummer)}</span></p>
<ul style="padding-left:20px;margin-top:8px;">
${regels
	.map(
		(r) =>
			`<li style="margin-bottom:8px;${r.leverbaar ? '' : 'color:#b42318;'}"><strong>${e(r.event)}</strong> – ${e(r.type)}${r.leverbaar ? '' : ' (niet beschikbaar)'}<br><span style="color:${MAIL.zacht};">${e(r.wanneerWaar)}</span></li>`
	)
	.join('\n')}
</ul>
${probleem ? `<p style="background:#fde4e1;padding:8px 12px;border-radius:6px;">${e(probleem)}</p>` : ''}
<h2 style="font-size:16px;margin:20px 0 4px;color:${MAIL.merk};">Hoe gaat het verder?</h2>
<p style="margin-top:0;">${e(levering)}</p>
<p>Vragen? Beantwoord deze mail of mail naar <a href="mailto:${e(w.email)}">${e(w.email)}</a>. Vermeld je ordernummer (${e(nummer)}).</p>
<p><a href="${e(bestelLink)}">Je bestelling bekijken</a></p>
<p>Met vriendelijke groet,<br>${e(w.handelsnaam)}</p>
<p style="color:${MAIL.zacht};font-size:12px;border-top:1px solid ${MAIL.rand};padding-top:12px;margin-bottom:0;">${e(disclaimer)}<br>${e(w.bedrijfsnaam)} · ${e(w.adres)}, ${e(postcodeEnPlaats)} · KvK ${e(w.kvkNummer)}</p>
</div>
</body>
</html>`;

	return { onderwerp, tekst, html };
}

/**
 * Maakt onderwerp, platte tekst en HTML van de geleverd-mail.
 * De Trustpilot-knop staat er alleen in als trustpilotUrl in bedrijfsgegevens.js
 * is ingevuld. Neutraal gevraagd ("hoe was het?"), zonder beloning of voorwaarde.
 */
export function bouwGeleverdMail(order) {
	const w = BEDRIJFSGEGEVENS;
	const nummer = order.ordernummer;
	const bestelLink = `${BASE_URL}/bedankt/${order.id}`;
	const review = trustpilotReviewLink();

	// Alleen tickets die echt bij deze order horen (zie fase2.sql)
	const regels = order.order_tickets
		.filter(({ ticket }) => ticket.order_id === order.id)
		.map(({ ticket }) => ({
			event: ticket.event.naam,
			type: ticket.type,
			wanneerWaar: `${formatDatum(ticket.event.datum)}, ${formatLocatie(ticket.event)}`
		}));

	const onderwerp = `Je tickets zijn verstuurd – bestelling ${nummer}`;
	const intro = `We hebben je tickets naar dit e-mailadres gestuurd, in een aparte mail. Zie je ze niet? Kijk dan even in je spammap, of mail ons met je ordernummer (${nummer}).`;
	const reviewTekst = 'Hoe was het bestellen bij ons? We horen het graag, ook als er iets beter kan.';
	const reviewKnop = 'Laat een review achter op Trustpilot';

	const tekst = [
		'Hallo,',
		'',
		intro,
		'',
		`Je bestelling (ordernummer ${nummer}):`,
		...regels.map((r) => `- ${r.event} – ${r.type}\n  ${r.wanneerWaar}`),
		'',
		...(review ? [reviewTekst, `${reviewKnop}: ${review}`, ''] : []),
		`Vragen? Beantwoord deze mail of mail naar ${w.email}.`,
		`Je bestelling bekijken: ${bestelLink}`,
		'',
		'Veel plezier!',
		w.handelsnaam,
		'',
		`${w.bedrijfsnaam} · KvK ${w.kvkNummer}`
	].join('\n');

	const e = escapeHtml;
	const html = `<!doctype html>
<html lang="nl">
<body style="margin:0;padding:24px;background:${MAIL.achtergrond};font-family:Arial,Helvetica,sans-serif;color:${MAIL.tekst};line-height:1.5;">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid ${MAIL.rand};border-radius:12px;padding:24px;">
${mailKop()}
<h1 style="font-size:20px;margin:0 0 16px;color:${MAIL.merk};">Je tickets zijn verstuurd</h1>
<p>Hallo,</p>
<p>${e(intro)}</p>
<p style="margin-bottom:4px;"><strong>Je bestelling</strong><br><span style="color:${MAIL.zacht};font-size:13px;">Ordernummer: ${e(nummer)}</span></p>
<ul style="padding-left:20px;margin-top:8px;">
${regels.map((r) => `<li style="margin-bottom:8px;"><strong>${e(r.event)}</strong> – ${e(r.type)}<br><span style="color:${MAIL.zacht};">${e(r.wanneerWaar)}</span></li>`).join('\n')}
</ul>
${
	review
		? `<div style="background:${MAIL.achtergrond};border-radius:12px;padding:16px;margin:20px 0;text-align:center;">
<p style="margin:0 0 12px;">${e(reviewTekst)}</p>
<a href="${e(review)}" style="display:inline-block;background:${MAIL.merk};color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:999px;">${e(reviewKnop)}</a>
</div>`
		: ''
}
<p>Vragen? Beantwoord deze mail of mail naar <a href="mailto:${e(w.email)}">${e(w.email)}</a>.</p>
<p><a href="${e(bestelLink)}">Je bestelling bekijken</a></p>
<p>Veel plezier!<br>${e(w.handelsnaam)}</p>
<p style="color:${MAIL.zacht};font-size:12px;border-top:1px solid ${MAIL.rand};padding-top:12px;margin-bottom:0;">${e(w.bedrijfsnaam)} · ${e(w.adres)}, ${e(postcodeEnPlaats)} · KvK ${e(w.kvkNummer)}</p>
</div>
</body>
</html>`;

	return { onderwerp, tekst, html };
}

export function escapeHtml(waarde) {
	return String(waarde)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}
