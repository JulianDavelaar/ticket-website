// Automatische SEO-teksten voor een event zonder eigen SEO-titel/-omschrijving.
// Met datum en plaats erin, zodat twee events met dezelfde naam (bv. twee dagen
// of twee jaren) toch elk een eigen titel en omschrijving in Google hebben.
import { BEDRIJFSGEGEVENS as w } from './bedrijfsgegevens.js';

const korteDatum = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Amsterdam' });
const langeDatum = new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });

/** Tekst inkorten op een heel woord, met … erachter. */
export function inkorten(tekst, max) {
	const t = String(tekst ?? '').replace(/\s+/g, ' ').trim();
	if (t.length <= max) return t;
	const stuk = t.slice(0, max - 1);
	return stuk.slice(0, Math.max(stuk.lastIndexOf(' '), max * 0.6)).replace(/[\s,.;:–-]+$/, '') + '…';
}

/**
 * "Lowlands 2027 tickets | 21 aug 2027, Biddinghuizen" (+ " · Ticketmaatje" als het past).
 * @param {{ naam: string, datum: string, plaats?: string | null }} event
 */
export function seoTitelVoor(event) {
	const waar = [korteDatum.format(new Date(event.datum)), event.plaats].filter(Boolean).join(', ');
	const basis = `${event.naam} tickets | ${waar}`;
	const metMerk = `${basis} · ${w.handelsnaam}`;
	return metMerk.length <= 65 ? metMerk : inkorten(basis, 65);
}

/**
 * Meta-omschrijving: de eerste alinea van de beschrijving als die lang genoeg is,
 * anders een zin met naam, datum en zaal/plaats.
 * @param {{ naam: string, datum: string, plaats?: string | null, locatie?: string | null }} event
 * @param {string} [eersteAlinea]
 */
export function seoOmschrijvingVoor(event, eersteAlinea) {
	if (eersteAlinea && eersteAlinea.length >= 80) return inkorten(eersteAlinea, 155);
	const waar = [event.locatie, event.plaats].filter(Boolean).join(' in ');
	return inkorten(
		`Tickets voor ${event.naam} op ${langeDatum.format(new Date(event.datum))}${waar ? ` in ${waar}` : ''}. Veilig betalen met ${w.betaalmethode} en je tickets per mail via ${w.handelsnaam}.`,
		155
	);
}
