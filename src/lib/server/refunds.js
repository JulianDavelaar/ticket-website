// Refunds: eerst bij Mollie, daarna pas in onze database.
import { supabase, controleer } from './supabase.js';
import { mollie, centNaarMollieBedrag } from './mollie.js';

/**
 * Betaalt een order volledig terug.
 *
 * Stappen:
 *   1. order ophalen en controleren (betaald/geleverd, nog geen refund)
 *   2. refund aanmaken bij Mollie (volledig bedrag)
 *   3-5. in één databasetransactie (verwerk_refund in fase4.sql):
 *        refund-id + reden opslaan, order op 'terugbetaald', tickets aanpassen
 *
 * Geeft terug:
 *   { ok: true, refundId, refundStatus }
 *   { ok: false, melding }   ← niets gewijzigd, of (zeldzaam) Mollie wel / database niet
 */
export async function betaalOrderTerug(orderId, reden) {
	// ── 1. Controleren
	const order = controleer(
		await supabase
			.from('orders')
			.select('id, ordernummer, status, bedrag_cent, mollie_payment_id, mollie_refund_id')
			.eq('id', orderId)
			.maybeSingle()
	);

	if (!order) {
		return { ok: false, melding: 'Deze order bestaat niet.' };
	}
	const kort = order.ordernummer;
	if (order.status !== 'betaald' && order.status !== 'geleverd') {
		return {
			ok: false,
			melding: `Order ${kort} staat op '${order.status}'; alleen betaalde of geleverde orders kun je terugbetalen.`
		};
	}
	if (order.mollie_refund_id) {
		return { ok: false, melding: `Order ${kort} heeft al een refund (${order.mollie_refund_id}).` };
	}
	if (!order.mollie_payment_id) {
		return { ok: false, melding: `Order ${kort} heeft geen Mollie-betaling.` };
	}

	// ── 2. Refund bij Mollie. Weigert Mollie, dan raken we de database niet aan.
	let refund;
	try {
		refund = await mollie.paymentRefunds.create({
			paymentId: order.mollie_payment_id,
			amount: { currency: 'EUR', value: centNaarMollieBedrag(order.bedrag_cent) },
			description: `Refund bestelling ${order.ordernummer}`,
			// Bewust ZONDER de reden: bij dezelfde idempotency key eist Mollie exact
			// dezelfde parameters. Met de reden erin zou een nieuwe poging met een andere
			// reden altijd mislukken. De reden staat in onze eigen database.
			metadata: { orderId: order.id },
			// Twee keer snel klikken? Dan geeft Mollie dezelfde refund terug i.p.v. een tweede.
			idempotencyKey: `refund-${order.id}`
		});
	} catch (fout) {
		console.error(`[refund] order ${order.id}: Mollie weigerde de refund`, fout);
		// De melding van Mollie letterlijk doorgeven.
		return { ok: false, melding: `Mollie weigerde de terugbetaling: ${fout.message}` };
	}

	console.log(
		`[refund] order ${order.id}: Mollie-refund ${refund.id} aangemaakt, status ${refund.status}`
	);

	// ── 3-5. Database bijwerken (één transactie)
	try {
		const resultaat = controleer(
			await supabase.rpc('verwerk_refund', {
				p_order_id: order.id,
				p_refund_id: refund.id,
				p_reden: reden
			})
		);

		const alVerwerktMetDezeRefund =
			resultaat.resultaat === 'niet_toegestaan' && resultaat.mollie_refund_id === refund.id;

		if (alVerwerktMetDezeRefund) {
			// Dubbele klik: een gelijktijdig verzoek heeft precies deze refund al
			// opgeslagen (Mollie gaf dankzij de idempotency key dezelfde refund terug).
			console.log(`[refund] order ${order.id}: refund ${refund.id} was al verwerkt (dubbele klik)`);
		} else if (resultaat.resultaat !== 'terugbetaald') {
			throw new Error(`verwerk_refund gaf '${resultaat.resultaat}' terug`);
		} else {
			console.log(`[refund] order ${order.id}: op terugbetaald, ${resultaat.tickets} ticket(s) aangepast`);
		}
	} catch (fout) {
		// Het geld is wél terugbetaald, maar onze database weet het niet.
		console.error(
			`[refund] LET OP: refund ${refund.id} voor order ${order.id} is bij Mollie aangemaakt, maar de database is NIET bijgewerkt. Handmatig herstellen!`,
			fout
		);
		return {
			ok: false,
			melding: `Let op: het geld is bij Mollie terugbetaald (refund ${refund.id}), maar de database is niet bijgewerkt. Zet order ${kort} (id ${order.id}) met de hand op 'terugbetaald' (zie README, Handige SQL).`
		};
	}

	return { ok: true, refundId: refund.id, refundStatus: refund.status };
}

/**
 * Haalt de actuele status van refunds op bij Mollie, allemaal tegelijk.
 * Lukt het voor een refund niet (binnen 5 seconden), dan is de status null.
 * @param {{ refundId: string, paymentId: string }[]} refunds
 * @returns {Promise<Map<string, string | null>>} refundId → status
 */
export async function haalRefundStatussenOp(refunds) {
	const metTimeout = (belofte) =>
		Promise.race([
			belofte,
			new Promise((_, nee) => setTimeout(() => nee(new Error('timeout')), 5000))
		]);

	const resultaten = await Promise.allSettled(
		refunds.map(({ refundId, paymentId }) =>
			metTimeout(mollie.paymentRefunds.get(refundId, { paymentId }))
		)
	);

	const statussen = new Map();
	resultaten.forEach((resultaat, i) => {
		const { refundId } = refunds[i];
		if (resultaat.status === 'fulfilled') {
			statussen.set(refundId, resultaat.value.status);
		} else {
			console.warn(`[refund] status van ${refundId} niet op te halen:`, resultaat.reason?.message);
			statussen.set(refundId, null);
		}
	});

	return statussen;
}
