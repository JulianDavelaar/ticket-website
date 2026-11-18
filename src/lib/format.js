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
