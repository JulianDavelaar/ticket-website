// Inloggen op /admin met één wachtwoord, zonder database of Supabase Auth.
//
// Na het inloggen krijgt de browser een cookie "admin_sessie" met de waarde
//     <vervaltijd in ms>.<handtekening>
// De handtekening is een HMAC-SHA256 van de vervaltijd met ADMIN_SECRET.
// Zonder ADMIN_SECRET kan niemand een geldige cookie maken of de vervaltijd
// oprekken. Het wachtwoord zelf komt nooit in de cookie.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { ADMIN_PASSWORD, ADMIN_SECRET } from '$app/env/private';

const COOKIE_NAAM = 'admin_sessie';
const GELDIG_MS = 7 * 24 * 60 * 60 * 1000; // 7 dagen

const COOKIE_OPTIES = {
	path: '/admin', // de browser stuurt hem alleen mee naar /admin-pagina's
	httpOnly: true,
	secure: true,
	sameSite: 'strict'
};

/**
 * Vergelijkt twee strings in constante tijd.
 * timingSafeEqual eist buffers van gelijke lengte; door eerst allebei te hashen
 * (SHA-256 = altijd 32 bytes) lekt er ook niets over de lengte.
 */
function gelijkInConstanteTijd(a, b) {
	const hashA = createHash('sha256').update(String(a)).digest();
	const hashB = createHash('sha256').update(String(b)).digest();
	return timingSafeEqual(hashA, hashB);
}

function onderteken(vervaltijd) {
	return createHmac('sha256', ADMIN_SECRET).update(`admin-sessie:${vervaltijd}`).digest('base64url');
}

/** Klopt het ingevoerde wachtwoord? */
export function wachtwoordKlopt(invoer) {
	if (typeof invoer !== 'string') return false;
	return gelijkInConstanteTijd(invoer, ADMIN_PASSWORD);
}

/** Zet de sessie-cookie (na een geslaagde login). */
export function startSessie(cookies) {
	const vervaltijd = String(Date.now() + GELDIG_MS);

	cookies.set(COOKIE_NAAM, `${vervaltijd}.${onderteken(vervaltijd)}`, {
		...COOKIE_OPTIES,
		maxAge: GELDIG_MS / 1000
	});
}

/** Wist de sessie-cookie (uitloggen). */
export function stopSessie(cookies) {
	cookies.delete(COOKIE_NAAM, COOKIE_OPTIES);
}

/** Heeft dit verzoek een geldige, niet-verlopen sessie-cookie? */
export function isIngelogd(cookies) {
	const waarde = cookies.get(COOKIE_NAAM);
	if (!waarde) return false;

	const delen = waarde.split('.');
	if (delen.length !== 2) return false;

	const [vervaltijd, handtekening] = delen;

	// Eerst de handtekening: zo weten we dat de vervaltijd niet is aangepast.
	if (!gelijkInConstanteTijd(handtekening, onderteken(vervaltijd))) return false;

	return Number(vervaltijd) > Date.now();
}
