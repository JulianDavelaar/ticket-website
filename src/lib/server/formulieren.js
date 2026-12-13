// Gedeelde controles voor de publieke formulieren (/aanvragen, /tickets-verkopen, /nieuwsbrief).

const EMAIL_PATROON = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** E-mailadres opschonen: spaties weg, kleine letters. null als het geen geldig adres is. */
export function schoonEmail(waarde) {
	const email = String(waarde ?? '')
		.trim()
		.toLowerCase();
	return email.length <= 254 && EMAIL_PATROON.test(email) ? email : null;
}

/**
 * Telefoonnummer opschonen. Leeg = '' (mag, het is optioneel).
 * Toegestaan: cijfers, spaties, + - ( ). Tussen 6 en 15 cijfers.
 * @returns {string | null} '' als leeg, null als ongeldig, anders het nummer
 */
export function schoonTelefoon(waarde) {
	const telefoon = String(waarde ?? '')
		.trim()
		.replace(/\s+/g, ' ');
	if (telefoon === '') return '';
	const cijfers = telefoon.replace(/\D/g, '');
	if (!/^[\d\s+()-]+$/.test(telefoon) || cijfers.length < 6 || cijfers.length > 15) return null;
	return telefoon;
}

// ── Honeypot ──────────────────────────────────────────────────────────────
// Een extra veld dat mensen niet zien (zie src/lib/Honeypot.svelte), maar dat
// simpele spambots wel invullen. Is het ingevuld, dan doen we alsof alles
// gelukt is, maar slaan we niets op en versturen we niets.

export const HONEYPOT_VELD = 'website';

export function isSpam(formulier) {
	return String(formulier.get(HONEYPOT_VELD) ?? '').trim() !== '';
}
