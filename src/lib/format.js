// Weergave-hulpjes. Mogen zowel op de server als in de browser draaien.

const euro = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });

/** 4950 → "€ 49,50". Bedragen blijven overal centen (integer); alleen hier delen we door 100. */
export function formatEuro(cent) {
	return euro.format(cent / 100);
}

// Vaste tijdzone, zodat server en browser exact dezelfde tekst maken.
const datumTijd = new Intl.DateTimeFormat('nl-NL', {
	weekday: 'long',
	day: 'numeric',
	month: 'long',
	year: 'numeric',
	hour: '2-digit',
	minute: '2-digit',
	timeZone: 'Europe/Amsterdam'
});

/** "2027-06-12T18:00:00Z" → "zaterdag 12 juni 2027 om 20:00" */
export function formatDatum(iso) {
	return datumTijd.format(new Date(iso));
}

/** Aantal minuten → "45 min", "3 u 12 min" of "2 d 4 u". */
export function formatDuur(minuten) {
	const m = Math.max(0, Math.floor(minuten));
	if (m < 60) return `${m} min`;

	const uren = Math.floor(m / 60);
	if (uren < 24) return `${uren} u ${m % 60} min`;

	return `${Math.floor(uren / 24)} d ${uren % 24} u`;
}

const kortDatumTijd = new Intl.DateTimeFormat('nl-NL', {
	day: 'numeric',
	month: 'short',
	hour: '2-digit',
	minute: '2-digit',
	timeZone: 'Europe/Amsterdam'
});

/** "2026-11-20T13:43:09Z" → "20 nov, 14:43" (compact, voor tabellen) */
export function formatKortDatum(iso) {
	return kortDatumTijd.format(new Date(iso));
}
