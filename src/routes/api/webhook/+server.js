// Webhook van Mollie: POST /api/webhook
//
// Mollie stuurt ALLEEN het payment-id mee (form-veld "id"), nooit de status.
// We halen de betaling daarom altijd zelf op bij Mollie en vertrouwen niets
// anders uit het verzoek. Zo kan niemand een betaling "vervalsen" door zelf
// dit adres aan te roepen.
//
// We geven altijd HTTP 200 terug (zie onderaan), en de verwerking is idempotent:
// dezelfde webhook twee keer verwerken heeft geen extra effect.
import { mollie } from '#lib/server/mollie.js';
import { supabase, controleer } from '#lib/server/supabase.js';
import { verwerkBetaald, geefTicketsVrij } from '#lib/server/reserveringen.js';

export async function POST({ request }) {
	try {
		await verwerkWebhook(request);
	} catch (fout) {
		console.error('[webhook] onverwachte fout bij verwerken', fout);
	}

	// Altijd 200: bij een foutcode blijft Mollie het opnieuw proberen.
	return new Response('OK', { status: 200 });
}

async function verwerkWebhook(request) {
	// 1. Payment-id uit de body lezen
	// (.catch: een verzoek zonder form-body behandelen we als "geen id")
	const formulier = await request.formData().catch(() => null);
	const paymentId = formulier?.get('id');

	if (typeof paymentId !== 'string' || !paymentId.startsWith('tr_')) {
		console.warn('[webhook] verzoek zonder geldig payment-id genegeerd:', paymentId);
		return;
	}

	// 2. Order opzoeken via het opgeslagen payment-id
	const order = controleer(
		await supabase
			.from('orders')
			.select('id, status')
			.eq('mollie_payment_id', paymentId)
			.maybeSingle()
	);

	if (!order) {
		console.warn(`[webhook] ${paymentId}: geen order gevonden met dit payment-id`);
		return;
	}

	// 3. Terugbetaalde order: NIETS doen.
	// Mollie roept deze webhook ook aan bij een refund. De betaling blijft dan
	// op 'paid' staan; zonder deze check zou je kunnen denken dat de order opnieuw
	// verwerkt moet worden. (De databasefuncties weigeren dat ook al, omdat ze
	// alleen 'open' orders aanpassen, maar we stoppen hier expliciet.)
	if (order.status === 'terugbetaald') {
		console.log(`[webhook] ${paymentId} (order ${order.id}): order is terugbetaald, niets gedaan`);
		return;
	}

	// 4. De betaling zelf ophalen bij Mollie: dit is de enige bron voor de status
	let betaling;
	try {
		betaling = await mollie.payments.get(paymentId);
	} catch (fout) {
		console.warn(`[webhook] ${paymentId}: onbekend bij Mollie of niet op te halen`, fout.message);
		return;
	}

	const log = (tekst) =>
		console.log(`[webhook] ${paymentId} (order ${order.id}, Mollie-status ${betaling.status}): ${tekst}`);

	// 5. Handelen op basis van de status bij Mollie.
	// (Idempotentie zit in de databasefuncties: die doen niets als de order al verwerkt is.)
	switch (betaling.status) {
		case 'paid': {
			const resultaat = await verwerkBetaald(order.id);

			if (resultaat.resultaat === 'al_verwerkt') {
				log('order was al verwerkt, niets gedaan');
			} else if (resultaat.missende_tickets > 0) {
				console.error(
					`[webhook] LET OP: order ${order.id} is betaald, maar ${resultaat.missende_tickets} ticket(s) waren al aan iemand anders gegeven. Handmatig terugbetalen!`
				);
			} else {
				log('order op betaald, tickets op verkocht');
			}
			break;
		}

		case 'expired':
		case 'failed':
		case 'canceled': {
			const resultaat = await geefTicketsVrij(order.id);

			if (resultaat.resultaat === 'al_verwerkt') {
				log(`order staat al op '${order.status}', niets gedaan`);
			} else {
				log(`${resultaat.aantal} ticket(s) terug op beschikbaar, order blijft open`);
			}
			break;
		}

		default:
			// open, pending, authorized: nog geen eindstatus, later volgt een nieuwe webhook.
			log('geen eindstatus, niets gedaan');
	}
}
