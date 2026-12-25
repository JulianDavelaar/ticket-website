// Draait bij ELK verzoek aan de server (pagina's, navigatie, form actions).
//
// 0. Oude pagina's doorsturen naar hun plek op de homepage.
// 1. CSRF: cross-site formulieren weigeren (behalve Mollie's webhook).
// 2. /admin: controleren of je bent ingelogd (behalve op /admin/login).
// 3. Winkel: de winkelwagen lezen en valideren, zodat elke load-functie en
//    action via `locals` een actuele, gecontroleerde winkelwagen heeft.
import { redirect } from '@sveltejs/kit';
import { dev } from '$app/env';
import { laadWinkelwagen } from '#lib/server/winkelwagen.js';
import { isIngelogd } from '#lib/server/admin-sessie.js';
import { isCsrfVerboden } from '#lib/server/csrf.js';
// Niet voor gebruik hier, maar zodat een ontbrekende PUBLIC_BASE_URL meteen bij
// het eerste verzoek opvalt in plaats van pas bij het afrekenen.
import '#lib/server/base-url.js';
import { meldMollieModus } from '#lib/server/mollie.js';

// Bij het opstarten van de server (op Vercel: bij elke "koude start"):
// in de log melden of Mollie in test- of LIVE-modus draait.
export function init() {
	meldMollieModus();
}

// Pagina's die nu een sectie van de homepage zijn. Zo blijven oude links en de resultaten
// in Google werken. 308 = voorgoed verhuisd.
const VERHUISD = {
	'/tickets': '#tickets',
	'/aanvragen': '#aanvragen',
	'/hoe-het-werkt': '#hoe-het-werkt',
	'/faq': '#faq',
	'/contact': '#contact',
	'/nieuwsbrief': '#nieuwsbrief'
};

export async function handle({ event, resolve }) {
	const sectie = VERHUISD[event.url.pathname.replace(/\/$/, '')];
	if (sectie) redirect(308, `/${event.url.search}${sectie}`);

	// ── 1. CSRF (zie src/lib/server/csrf.js). Net als de ingebouwde check van
	// SvelteKit alleen buiten dev: via de tunnel ziet de dev-server http:// terwijl
	// de browser https:// als Origin stuurt, en dan zou elk formulier falen.
	if (!dev && isCsrfVerboden(event.request, event.url)) {
		console.warn(
			`[csrf] geweigerd: ${event.request.method} ${event.url.pathname} met Origin ${event.request.headers.get('origin') ?? '(geen)'}`
		);
		const melding = `Cross-site ${event.request.method} form submissions are forbidden`;
		return event.request.headers.get('accept') === 'application/json'
			? Response.json({ message: melding }, { status: 403 })
			: new Response(melding, { status: 403 });
	}

	// route.id is de map van de route, bv. '/admin/voorraad'. Die is ook gezet bij
	// data-verzoeken (navigatie) en form actions, dus die vallen er allemaal onder.
	const routeId = event.route.id ?? '';

	if (routeId === '/admin' || routeId.startsWith('/admin/')) {
		event.locals.isAdmin = isIngelogd(event.cookies);

		if (!event.locals.isAdmin && routeId !== '/admin/login') {
			const terug = encodeURIComponent(event.url.pathname);
			redirect(303, `/admin/login?terug=${terug}`);
		}

		// De admin heeft niets met de winkelwagen te maken.
		return resolve(event);
	}

	// Doorverwijzing naar een geüploade foto: geen winkelwagen (scheelt een databasevraag per foto).
	if (routeId === '/fotos/[bestand]') return resolve(event);
	// Sitemap en robots.txt (voor zoekmachines): ook geen winkelwagen nodig.
	if (routeId === '/sitemap.xml' || routeId === '/robots.txt') return resolve(event);

	const { tickets, verwijderd } = await laadWinkelwagen(event.cookies);

	event.locals.winkelwagen = tickets;
	event.locals.verwijderdUitWinkelwagen = verwijderd;

	return resolve(event);
}
