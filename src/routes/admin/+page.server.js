// /admin – de werklijst. Toegang wordt gecontroleerd in src/hooks.server.js.
import { fail, redirect } from '@sveltejs/kit';
import { supabase, controleer } from '#lib/server/supabase.js';
import { isUuid } from '#lib/server/winkelwagen.js';
import { betaalOrderTerug, haalRefundStatussenOp } from '#lib/server/refunds.js';
import { REFUND_REDENEN, REFUND_STATUSSEN, isRefundReden } from '#lib/refunds.js';
import { stuurBevestiging, stuurGeleverdMail, foutTekst } from '#lib/server/mail.js';
import { nogInTeVullen } from '#lib/bedrijfsgegevens.js';
import { nieuwsbriefTellingen } from '#lib/server/nieuwsbrief.js';

const URGENT_NA_MINUTEN = 24 * 60;
const OPEN_NA_MINUTEN = 30;

const ORDER_VELDEN = `
	id, ordernummer, email, bedrag_cent, status, aangemaakt_op, betaald_op, geleverd_op,
	mollie_payment_id, mollie_refund_id, refund_reden, terugbetaald_op, email_verzonden_op, geleverd_mail_op,
	order_tickets (ticket:tickets (type, order_id, event:events (naam, datum)))
`;

function minutenGeleden(iso, nu) {
	return (nu - new Date(iso).getTime()) / 60000;
}

/** Zet een order uit de database om naar precies wat de pagina toont. */
function naarWeergave(order, nu) {
	const tickets = order.order_tickets.map(({ ticket }) => ({
		event: ticket.event.naam,
		eventDatum: ticket.event.datum,
		type: ticket.type,
		// Na een late betaling kan een ticket al aan iemand anders zijn gegeven
		// (zie fase2.sql). Zo'n ticket kun je niet leveren.
		leverbaar: ticket.order_id === order.id
	}));

	const wachtMinuten = minutenGeleden(order.betaald_op ?? order.aangemaakt_op, nu);

	return {
		id: order.id,
		// Leesbaar ordernummer (TM-…). Het uuid (id) blijft het interne id.
		ordernummer: order.ordernummer,
		email: order.email,
		status: order.status,
		bedragCent: order.bedrag_cent,
		aangemaaktOp: order.aangemaakt_op,
		geleverdOp: order.geleverd_op,
		terugbetaaldOp: order.terugbetaald_op,
		mailVerstuurdOp: order.email_verzonden_op,
		geleverdMailOp: order.geleverd_mail_op,
		refundId: order.mollie_refund_id,
		refundReden: REFUND_REDENEN[order.refund_reden]?.label ?? order.refund_reden,
		wachtMinuten,
		urgent: order.status === 'betaald' && wachtMinuten > URGENT_NA_MINUTEN,
		tickets,
		nietLeverbaar: tickets.filter((ticket) => !ticket.leverbaar).length
	};
}

export async function load({ url }) {
	const nu = Date.now();
	const openGrens = new Date(nu - OPEN_NA_MINUTEN * 60000).toISOString();

	// Alle queries tegelijk.
	const [teLeveren, recentGeleverd, terugbetaald, openstaand, aanvragen, aanbiedingen, nieuwsbrief] = await Promise.all([
		supabase
			.from('orders')
			.select(ORDER_VELDEN)
			.eq('status', 'betaald')
			.order('betaald_op', { ascending: true }),
		supabase
			.from('orders')
			.select(ORDER_VELDEN)
			.eq('status', 'geleverd')
			.order('geleverd_op', { ascending: false, nullsFirst: false })
			.limit(20),
		supabase
			.from('orders')
			.select(ORDER_VELDEN)
			.eq('status', 'terugbetaald')
			.order('terugbetaald_op', { ascending: false, nullsFirst: false })
			.limit(20),
		supabase
			.from('orders')
			.select(ORDER_VELDEN)
			.eq('status', 'open')
			.lt('aangemaakt_op', openGrens)
			.order('aangemaakt_op', { ascending: false })
			.limit(50),
		// Aanvragen: eerst de nieuwe ('nieuw' > 'afgehandeld' alfabetisch), dan de nieuwste
		supabase
			.from('aanvragen')
			.select('id, event_id, event_naam, dag, soort, datum, aantal, email, telefoon, status, aangemaakt_op')
			.order('status', { ascending: false })
			.order('aangemaakt_op', { ascending: false })
			.limit(30),
		// Aangeboden tickets (via /tickets-verkopen), zelfde volgorde
		supabase
			.from('aanbiedingen')
			.select('id, event_naam, datum, aantal, soort, vraagprijs_cent, naam, email, telefoon, opmerking, status, aangemaakt_op')
			.order('status', { ascending: false })
			.order('aangemaakt_op', { ascending: false })
			.limit(30),
		nieuwsbriefTellingen()
	]);

	const terugbetaaldRijen = controleer(terugbetaald);

	// De status van een refund verandert bij Mollie (queued → pending → refunded),
	// en die slaan we niet op. Daarom halen we hem live op, voor alle 20 tegelijk.
	const refundStatussen = await haalRefundStatussenOp(
		terugbetaaldRijen
			.filter((order) => order.mollie_refund_id && order.mollie_payment_id)
			.map((order) => ({ refundId: order.mollie_refund_id, paymentId: order.mollie_payment_id }))
	);

	// Melding na een refund (zie action 'terugbetalen' hieronder).
	// De status in de URL (?refundstatus=…) is die van het moment van terugbetalen en
	// verandert daarna niet meer: blijft het tabblad open of ververs je de pagina, dan
	// zou hij verouderd zijn (bv. 'pending' terwijl Mollie inmiddels 'queued' zegt).
	// Daarom tonen we de LIVE status van Mollie, net als in de tabel "Terugbetaald".
	// Alleen als die niet op te halen is, valt de melding terug op de status uit de URL.
	const gemeldeOrderId = url.searchParams.get('terugbetaald');
	const statusUitUrl = url.searchParams.get('refundstatus');
	const gemeldeOrder = isUuid(gemeldeOrderId) ? terugbetaaldRijen.find((order) => order.id === gemeldeOrderId) : null;
	const liveStatus = gemeldeOrder ? (refundStatussen.get(gemeldeOrder.mollie_refund_id) ?? null) : null;
	const refundMelding = gemeldeOrder
		? liveStatus
			? { ordernummer: gemeldeOrder.ordernummer, status: liveStatus, live: true }
			: Object.hasOwn(REFUND_STATUSSEN, statusUitUrl ?? '')
				? { ordernummer: gemeldeOrder.ordernummer, status: statusUitUrl, live: false }
				: null
		: null;

	return {
		refundMelding,
		// Bedrijfsgegevens met [[…]] erin (src/lib/bedrijfsgegevens.js): die komen ook in de mail.
		placeholders: nogInTeVullen(),
		mailMelding:
			url.searchParams.get('mail') === 'verstuurd'
				? 'Bevestigingsmail verstuurd.'
				: url.searchParams.get('mail') === 'geleverd'
					? 'Geleverd-mail verstuurd.'
					: null,
		geleverdMailMislukt: url.searchParams.get('geleverdmail') === 'mislukt',
		teLeveren: controleer(teLeveren).map((order) => naarWeergave(order, nu)),
		recentGeleverd: controleer(recentGeleverd).map((order) => naarWeergave(order, nu)),
		terugbetaald: terugbetaaldRijen.map((order) => ({
			...naarWeergave(order, nu),
			refundStatus: refundStatussen.get(order.mollie_refund_id) ?? null
		})),
		openstaand: controleer(openstaand).map((order) => naarWeergave(order, nu)),
		aanvragen: controleer(aanvragen),
		aanbiedingen: controleer(aanbiedingen),
		nieuwsbrief
	};
}

export const actions = {
	geleverd: async ({ request }) => {
		const formulier = await request.formData();
		const orderId = formulier.get('order_id');

		if (!isUuid(orderId)) {
			return fail(400, { melding: 'Onbekende order.' });
		}

		// Alleen een order die op 'betaald' staat gaat naar 'geleverd'. Een dubbele
		// klik of een oud tabblad kan zo nooit een andere status overschrijven.
		const bijgewerkt = controleer(
			await supabase
				.from('orders')
				.update({ status: 'geleverd', geleverd_op: new Date().toISOString() })
				.eq('id', orderId)
				.eq('status', 'betaald')
				.select('id')
		);

		if (bijgewerkt.length === 0) {
			return fail(409, {
				melding: "Deze order stond niet (meer) op 'betaald'; er is niets gewijzigd."
			});
		}

		console.log(`[admin] order ${orderId} op geleverd gezet`);

		// Mail "Je tickets zijn verstuurd" (met Trustpilot-knop) naar de klant. Mislukt
		// die, dan blijft de order wél geleverd; in "Recent geleverd" staat dan een knop
		// om hem opnieuw te sturen. De idempotency key voorkomt een dubbele mail.
		try {
			const { resultaat, waarschuwing } = await stuurGeleverdMail(orderId, { idempotencyKey: `geleverd-${orderId}` });
			if (waarschuwing) console.warn(`[mail] order ${orderId}: ${waarschuwing}`);
			if (resultaat !== 'verstuurd' && resultaat !== 'al_verstuurd') {
				console.warn(`[mail] order ${orderId}: geen geleverd-mail (${resultaat})`);
			}
		} catch (fout) {
			console.error(`[mail] MISLUKT (geleverd-mail) voor order ${orderId}: ${foutTekst(fout)}`);
			redirect(303, '/admin?geleverdmail=mislukt#geleverd');
		}

		// Post/Redirect/Get: een refresh herhaalt de actie niet.
		redirect(303, '/admin');
	},

	aanvraagAfgehandeld: async ({ request }) => {
		const aanvraagId = (await request.formData()).get('aanvraag_id');
		if (!isUuid(aanvraagId)) {
			return fail(400, { melding: 'Onbekende aanvraag.' });
		}
		controleer(
			await supabase
				.from('aanvragen')
				.update({ status: 'afgehandeld', afgehandeld_op: new Date().toISOString() })
				.eq('id', aanvraagId)
				.eq('status', 'nieuw')
		);
		redirect(303, '/admin#aanvragen');
	},

	aanbiedingAfgehandeld: async ({ request }) => {
		const aanbiedingId = (await request.formData()).get('aanbieding_id');
		if (!isUuid(aanbiedingId)) {
			return fail(400, { melding: 'Onbekende aanbieding.' });
		}
		controleer(
			await supabase
				.from('aanbiedingen')
				.update({ status: 'afgehandeld', afgehandeld_op: new Date().toISOString() })
				.eq('id', aanbiedingId)
				.eq('status', 'nieuw')
		);
		redirect(303, '/admin#aanbiedingen');
	},

	mailOpnieuw: async ({ request }) => {
		const formulier = await request.formData();
		const orderId = formulier.get('order_id');

		if (!isUuid(orderId)) {
			return fail(400, { melding: 'Onbekende order.' });
		}

		// Bewust zonder idempotency key: een eerder mislukte poging met dezelfde key
		// zou deze nieuwe poging anders kunnen blokkeren. Dubbel versturen voorkomt
		// stuurBevestiging zelf, via email_verzonden_op.
		let resultaat;
		try {
			resultaat = await stuurBevestiging(orderId);
		} catch (fout) {
			console.error(`[mail] MISLUKT (opnieuw sturen) voor order ${orderId}: ${foutTekst(fout)}`);
			return fail(502, { melding: `Mail niet verstuurd. ${foutTekst(fout)}`, mailOrderId: orderId });
		}

		if (resultaat.resultaat === 'al_verstuurd') {
			return fail(409, { melding: 'De bevestiging voor deze order was al verstuurd.' });
		}
		if (resultaat.resultaat !== 'verstuurd') {
			return fail(409, {
				melding: `Geen mail verstuurd voor deze order (${resultaat.resultaat}).`
			});
		}

		redirect(303, '/admin?mail=verstuurd');
	},

	geleverdMailOpnieuw: async ({ request }) => {
		const orderId = (await request.formData()).get('order_id');
		if (!isUuid(orderId)) {
			return fail(400, { melding: 'Onbekende order.' });
		}

		let resultaat;
		try {
			resultaat = await stuurGeleverdMail(orderId);
		} catch (fout) {
			console.error(`[mail] MISLUKT (geleverd-mail opnieuw) voor order ${orderId}: ${foutTekst(fout)}`);
			return fail(502, { melding: `Mail niet verstuurd. ${foutTekst(fout)}`, geleverdMailOrderId: orderId });
		}
		if (resultaat.resultaat === 'al_verstuurd') {
			return fail(409, { melding: 'De geleverd-mail voor deze order was al verstuurd.', geleverdMailOrderId: orderId });
		}
		if (resultaat.resultaat !== 'verstuurd') {
			return fail(409, { melding: `Geen mail verstuurd voor deze order (${resultaat.resultaat}).`, geleverdMailOrderId: orderId });
		}
		redirect(303, '/admin?mail=geleverd#geleverd');
	},

	terugbetalen: async ({ request }) => {
		const formulier = await request.formData();
		const orderId = formulier.get('order_id');
		const reden = formulier.get('reden');

		if (!isUuid(orderId)) {
			return fail(400, { melding: 'Onbekende order.' });
		}
		// refundOrderId: zodat de pagina de melding ook bij het juiste refund-blok toont.
		if (!isRefundReden(reden)) {
			return fail(400, { melding: 'Kies een reden voor de terugbetaling.', refundOrderId: orderId });
		}

		const resultaat = await betaalOrderTerug(orderId, reden);

		if (!resultaat.ok) {
			return fail(409, { melding: resultaat.melding, refundOrderId: orderId });
		}

		// Post/Redirect/Get, met de refund-status uit Mollie's antwoord in de URL
		// zodat de pagina hem bovenaan kan tonen.
		redirect(
			303,
			`/admin?terugbetaald=${orderId}&refundstatus=${encodeURIComponent(resultaat.refundStatus)}`
		);
	}
};
