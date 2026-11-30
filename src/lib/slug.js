// Slug = het stukje van de URL van een event: /event/<slug>.
// Mag zowel op de server als in de browser draaien (het eventformulier vult
// de slug al in terwijl je de naam typt).

export const SLUG_MAX = 80;

/** Alleen kleine letters, cijfers en losse streepjes, bv. "lowlands-2027". */
export const SLUG_PATROON = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "Lowlands 2027 – Zaterdag" → "lowlands-2027-zaterdag" */
export function maakSlug(tekst) {
	return String(tekst ?? '')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '') // accenten weg: é → e
		.toLowerCase()
		.replace(/&/g, ' en ')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, SLUG_MAX)
		.replace(/-+$/, '');
}
