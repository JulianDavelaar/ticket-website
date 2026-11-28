// Webhook van Mollie: POST /api/webhook
//
// Mollie stuurt ALLEEN het payment-id mee (form-veld "id"), nooit de status.
// We halen de betaling daarom altijd zelf op bij Mollie en vertrouwen niets
// anders uit het verzoek. Zo kan niemand een betaling "vervalsen" door zelf
// dit adres aan te roepen. (Daarom is dit ook het enige pad dat zonder Origin-
// header een formulier mag sturen, zie src/lib/server/csrf.js.)
//
// Antwoord:
//   200 → klaar, of niets te doen (onbekend id, order bestaat niet, al verwerkt).
//         Mollie stopt dan met proberen.
//   500 → tijdelijke fout (Mollie of database onbereikbaar, onverwachte fout).
//         Mollie probeert het later opnieuw (tot ~26 uur lang). Dat is veilig,
//         want de verwerking is idempotent: twee keer verwerken = één keer.
import { mollie } from '#lib/server/mollie.js';
import { supabase } from '#lib/server/supabase.js';
import { verwerkBetaald, geefTicketsVrij } from '#lib/server/reserveringen.js';
import { stuurBevestigingVeilig } from '#lib/server/mail.js';

/** Fout waarbij Mollie het later opnieuw moet proberen. */
class TijdelijkeFout extends Error {}

const ok = () => new Response('OK', { status: 200 });

export async function POST({ request }) {
	let paymentId = '(onbekend)';

	try {
		// (.catch: een verzoek zonder form-body behandelen we als "geen id")
		const formulier = await request.formData().catch(() => null);
		const id = formulier?.get('id');

		if (typeof id !== 'string' || !id.startsWith('tr_')) {
			console.warn('[webhook] verzoek zonder geldig payment-id genegeerd:', id);
			return ok();
		}

		paymentId = id;
		await verwerkWebhook(paymentId);
		return ok();
	} catch (fout) {
		// Alles wat hier aankomt is een tijdelijke of onverwachte fout → opnieuw proberen.
		const soort = fout instanceof TijdelijkeFout ? fout.message : `onverwachte fout: ${fout?.message ?? fout}`;
		console.error(`[webhook] RETRY ${paymentId}: ${soort}`, fout instanceof TijdelijkeFout ? fout.cause ?? '' : fout);
		return new Response('Tijdelijke fout, probeer later opnieuw', { status: 500 });
	}
}

async function verwerkWebhook(paymentId) {
	// 1. Order opzoeken via het opgeslagen payment-id
	const { data: order, error: dbFout } = await supabase
		.from('orders')
		.select('id, status')
		.eq('mollie_payment_id', paymentId)
		.maybeSingle();

	if (dbFout) {
		throw new TijdelijkeFout('database niet bereikbaar bij opzoeken order', { cause: dbFout });
	}

	if (!order) {
		console.warn(`[webhook] ${paymentId}: geen order gevonden met dit payment-id`);
		return; // 200: niets te doen
	}

	// 2. Terugbetaalde order: NIETS doen.
	// Mollie roept deze webhook ook aan bij een refund. De betaling blijft dan
	// op 'paid' staan. (De databasefuncties weigeren het ook al, omdat ze alleen
	// 'open' orders aanpassen, maar we stoppen hier expliciet.)
	if (order.status === 'terugbetaald') {
		console.log(`[webhook] ${paymentId} (order ${order.id}): order is terugbetaald, niets gedaan`);
		return;
	}

	// 3. De betaling zelf ophalen bij Mollie: de enige bron voor de status.
	// De order bestaat, dus het id is echt van ons: lukt dit niet, dan is
	// Mollie (of het netwerk) tijdelijk niet bereikbaar → opnieuw proberen.
	let betaling;
	try {
		betaling = await mollie.payments.get(paymentId);
	} catch (fout) {
		throw new TijdelijkeFout(`Mollie niet bereikbaar of gaf een fout (${fout.message})`, { cause: fout });
	}

	const log = (tekst) =>
		console.log(`[webhook] ${paymentId} (order ${order.id}, Mollie-status ${betaling.status}): ${tekst}`);

	// 4. Handelen op basis van de status bij Mollie.
	// Idempotentie zit in de databasefuncties: die doen niets als de order al
	// verwerkt is. Een databasefout gooit (via controleer) een fout → 500.
	switch (betaling.status) {
		case 'paid': {
			const resultaat = await metDatabase(() => verwerkBetaald(order.id));

			if (resultaat.resultaat === 'al_verwerkt') {
				log('order was al verwerkt, niets gedaan');
			} else if (resultaat.missende_tickets > 0) {
				console.error(
					`[webhook] LET OP: order ${order.id} is betaald, maar ${resultaat.missende_tickets} ticket(s) waren al aan iemand anders gegeven. Handmatig terugbetalen!`
				);
			} else {
				log('order op betaald, tickets op verkocht');
			}

			// Bevestigingsmail. Ook bij 'al_verwerkt': als een eerdere webhook de order
			// wel betaalde maar vóór de mail stopte, gaat hij alsnog. stuurBevestiging
			// verstuurt niets als email_verzonden_op al gevuld is, en deze aanroep gooit
			// nooit een fout: een mislukte mail mag de webhook niet laten falen.
			await stuurBevestigingVeilig(order.id);
			break;
		}

		case 'expired':
		case 'failed':
		case 'canceled': {
			const resultaat = await metDatabase(() => geefTicketsVrij(order.id));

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

/** Voert een databasefunctie uit; elke fout wordt een TijdelijkeFout (→ 500, opnieuw proberen). */
async function metDatabase(functie) {
	try {
		return await functie();
	} catch (fout) {
		throw new TijdelijkeFout('databasefout bij verwerken', { cause: fout });
	}
}
