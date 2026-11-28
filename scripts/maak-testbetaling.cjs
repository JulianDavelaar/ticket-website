// Testhulpje: maakt een order + Mollie-testbetaling aan met iDEAL al gekozen.
//
// Waarom? In de gewone afrekenflow kiest de klant zelf de betaalmethode. Kies je
// dan op Mollie's testpagina "failed", "canceled" of "expired", dan stuurt Mollie
// je terug naar de methodekeuze en blijft de betaling 'open'. Met een vooraf
// gekozen methode zijn die statussen wél direct definitief, zodat je de webhook
// voor mislukte betalingen kunt testen.
//
// Gebruik (dev-server en tunnel moeten draaien):
//   node --env-file=.env scripts/maak-testbetaling.cjs [e-mailadres koper]
// Open daarna de checkout-URL die het script toont en kies een status.
//
// Het e-mailadres krijgt bij 'paid' een ECHTE bevestigingsmail (via Resend).
// Standaard is dat delivered@resend.dev: Resend's testadres, dat alles accepteert
// zonder dat er iets bounced. Gebruik geen verzonnen adressen als test@example.com:
// bounces zijn slecht voor de reputatie van je afzenderdomein.

const { createClient } = require('@supabase/supabase-js');
const { createMollieClient } = require('@mollie/api-client');

const { SUPABASE_URL, SUPABASE_SECRET_KEY, MOLLIE_API_KEY, PUBLIC_BASE_URL } = process.env;

if (!MOLLIE_API_KEY?.startsWith('test_')) {
	console.error('Dit script werkt alleen met een Mollie TEST-key (test_...).');
	process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
	auth: { persistSession: false }
});
const mollie = createMollieClient({ apiKey: MOLLIE_API_KEY });
const baseUrl = PUBLIC_BASE_URL.replace(/\/+$/, '');
const koperEmail = process.argv[2] || 'delivered@resend.dev';

async function main() {
	// Goedkoopste beschikbare ticket
	const { data: ticket, error: ticketFout } = await supabase
		.from('tickets')
		.select('id, type')
		.eq('status', 'beschikbaar')
		.order('verkoopprijs_cent')
		.limit(1)
		.maybeSingle();
	if (ticketFout) throw ticketFout;
	if (!ticket) throw new Error('Geen beschikbaar ticket gevonden');

	// Zelfde databasefunctie als de app
	const { data: reservering, error: reserveerFout } = await supabase.rpc('reserveer_tickets', {
		p_ticket_ids: [ticket.id],
		p_email: koperEmail
	});
	if (reserveerFout) throw reserveerFout;
	if (!reservering.order_id) throw new Error('Reserveren mislukt: ' + JSON.stringify(reservering));

	const orderId = reservering.order_id;
	const cent = reservering.bedrag_cent;
	const restCent = cent % 100;

	const betaling = await mollie.payments.create({
		amount: { currency: 'EUR', value: `${(cent - restCent) / 100}.${String(restCent).padStart(2, '0')}` },
		description: `Order ${orderId}`,
		method: 'ideal',
		redirectUrl: `${baseUrl}/bedankt/${orderId}`,
		webhookUrl: `${baseUrl}/api/webhook`,
		metadata: { orderId }
	});

	const { error: updateFout } = await supabase
		.from('orders')
		.update({ mollie_payment_id: betaling.id })
		.eq('id', orderId);
	if (updateFout) throw updateFout;

	console.log(`Order:    ${orderId} (${ticket.type}, ${cent} cent)`);
	console.log(`Betaling: ${betaling.id}`);
	console.log(`Open deze URL en kies een bank + status:\n${betaling.getCheckoutUrl()}`);
}

main().catch((fout) => {
	console.error('Mislukt:', fout.message ?? fout);
	process.exit(1);
});
