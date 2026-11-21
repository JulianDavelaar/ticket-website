// /admin – de werklijst. Toegang wordt gecontroleerd in src/hooks.server.js.
import { fail, redirect } from '@sveltejs/kit';
import { supabase, controleer } from '#lib/server/supabase.js';
import { isUuid } from '#lib/server/winkelwagen.js';
import { betaalOrderTerug, haalRefundStatussenOp } from '#lib/server/refunds.js';
import { REFUND_REDENEN, REFUND_STATUSSEN, isRefundReden } from '#lib/refunds.js';

const URGENT_NA_MINUTEN = 24 * 60;
const OPEN_NA_MINUTEN = 30;

const ORDER_VELDEN = `
	id, email, bedrag_cent, status, aangemaakt_op, betaald_op, geleverd_op,
	mollie_payment_id, mollie_refund_id, refund_reden, terugbetaald_op,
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
		kortId: order.id.slice(0, 8),
		email: order.email,
		status: order.status,
		bedragCent: order.bedrag_cent,
		aangemaaktOp: order.aangemaakt_op,
		geleverdOp: order.geleverd_op,
		terugbetaaldOp: order.terugbetaald_op,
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

	// Vier queries tegelijk.
	const [teLeveren, recentGeleverd, terugbetaald, openstaand] = await Promise.all([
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
			.limit(50)
	]);

	const terugbetaaldRijen = controleer(terugbetaald);

	// De status van een refund verandert bij Mollie (queued → pending → refunded),
	// en die slaan we niet op. Daarom halen we hem live op, voor alle 20 tegelijk.
	const refundStatussen = await haalRefundStatussenOp(
		terugbetaaldRijen
			.filter((order) => order.mollie_refund_id && order.mollie_payment_id)
			.map((order) => ({ refundId: order.mollie_refund_id, paymentId: order.mollie_payment_id }))
	);

	// Melding na een refund (zie action 'terugbetalen' hieronder). De status komt
	// uit het antwoord van Mollie op het moment van terugbetalen.
	const gemeldeOrder = url.searchParams.get('terugbetaald');
	const gemeldeStatus = url.searchParams.get('refundstatus');
	const refundMelding =
		isUuid(gemeldeOrder) && Object.hasOwn(REFUND_STATUSSEN, gemeldeStatus ?? '')
			? { kortId: gemeldeOrder.slice(0, 8), status: gemeldeStatus }
			: null;

	return {
		refundMelding,
		teLeveren: controleer(teLeveren).map((order) => naarWeergave(order, nu)),
		recentGeleverd: controleer(recentGeleverd).map((order) => naarWeergave(order, nu)),
		terugbetaald: terugbetaaldRijen.map((order) => ({
			...naarWeergave(order, nu),
			refundStatus: refundStatussen.get(order.mollie_refund_id) ?? null
		})),
		openstaand: controleer(openstaand).map((order) => naarWeergave(order, nu))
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
				melding: `Order ${orderId.slice(0, 8)} stond niet (meer) op 'betaald'; er is niets gewijzigd.`
			});
		}

		console.log(`[admin] order ${orderId} op geleverd gezet`);

		// Post/Redirect/Get: een refresh herhaalt de actie niet.
		redirect(303, '/admin');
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
