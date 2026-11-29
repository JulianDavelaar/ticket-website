// Vercel Web Analytics voor de winkel (zonder cookies).
//
// @vercel/analytics noemt officieel alleen SvelteKit 1 en 2. Daarom gebruiken we
// niet de 'sveltekit'-subexport, maar de framework-onafhankelijke inject().
// Die laadt Vercel's script, en dat telt zelf ook navigaties binnen de site.
// Alleen aangeroepen vanuit de shop-layout, dus nooit in /admin.
import { inject } from '@vercel/analytics';
import { dev } from '$app/env';

let gestart = false;

export function startAnalytics() {
	if (gestart) return; // één keer per bezoek is genoeg
	gestart = true;

	inject({
		// In dev logt het script alleen in de console en verstuurt het niets.
		mode: dev ? 'development' : 'production',
		beforeSend: opschonen
	});
}

/**
 * Haalt privacygevoelige delen uit de URL voordat er iets naar Vercel gaat:
 * - /admin wordt nooit verstuurd (extra zekerheid);
 * - de token in nieuwsbrieflinks (bevestigen/uitschrijven) gaat eraf;
 * - het order-id in /bedankt/<id> wordt vervangen door [order].
 */
function opschonen(event) {
	const url = new URL(event.url);

	if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return null;

	url.searchParams.delete('token');
	url.pathname = url.pathname.replace(/^\/bedankt\/[^/]+/, '/bedankt/[order]');

	return { ...event, url: url.toString() };
}
