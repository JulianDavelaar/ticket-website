// Teksten rond refunds. Gedeeld door server en pagina (geen geheimen hierin).

/** Redenen voor een refund: code (zoals in de database) → tekst en wat er met de tickets gebeurt. */
export const REFUND_REDENEN = {
	niet_verkregen: {
		label: 'Ticket niet verkregen',
		uitleg: "Tickets worden 'vervallen' (niet meer te koop).",
		ticketsWorden: 'vervallen'
	},
	koper_zag_af: {
		label: 'Koper zag ervan af',
		uitleg: "Tickets gaan terug op 'beschikbaar' (weer te koop).",
		ticketsWorden: 'beschikbaar'
	}
};

export function isRefundReden(code) {
	return typeof code === 'string' && Object.hasOwn(REFUND_REDENEN, code);
}

/**
 * Status van een refund bij Mollie → tekst voor de admin.
 * soort: 'ok' | 'bezig' | 'waarschuwing' | 'fout' (bepaalt de kleur).
 */
export const REFUND_STATUSSEN = {
	queued: {
		tekst: 'Wacht op saldo – stort geld in het Mollie-dashboard. Nog NIET uitbetaald aan de koper.',
		soort: 'waarschuwing'
	},
	pending: { tekst: 'Wordt verwerkt', soort: 'bezig' },
	processing: { tekst: 'Wordt verwerkt', soort: 'bezig' },
	refunded: { tekst: 'Uitbetaald aan de koper', soort: 'ok' },
	failed: { tekst: 'Mislukt – controleer in het Mollie-dashboard', soort: 'fout' },
	canceled: { tekst: 'Geannuleerd – niet uitbetaald', soort: 'fout' }
};

export function refundStatusInfo(status) {
	return (
		REFUND_STATUSSEN[status] ?? {
			tekst: status ? `Onbekende status: ${status}` : 'Status onbekend (Mollie niet bereikbaar)',
			soort: 'waarschuwing'
		}
	);
}
