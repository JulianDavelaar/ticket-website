// Hulpjes voor /admin/events: formulieren lezen en controleren, Nederlandse
// tijd omrekenen, bedragen in euro's omzetten en een vrije slug kiezen.
import { supabase, controleer } from './supabase.js';
import { maakSlug, SLUG_PATROON, SLUG_MAX } from '#lib/slug.js';
import { bibliotheekFoto } from '#lib/afbeeldingen.js';
import { BEKENDE_NAMEN } from '#lib/bekende-events.js';
import { geldigePlaats } from '#lib/locatie.js';

/**
 * Namen voor de suggesties bij "Naam" van een event: de lijst met bekende
 * festivals en locaties (src/lib/bekende-events.js) plus de namen van events
 * die al in de database staan. Iets anders typen mag altijd.
 */
export async function bekendeEnBestaandeNamen() {
	const rijen = controleer(await supabase.from('events').select('naam').limit(1000));
	return [...new Set([...BEKENDE_NAMEN, ...rijen.map((r) => r.naam)])].sort((a, b) => a.localeCompare(b, 'nl'));
}

/**
 * Zalen die al bij events zijn ingevuld (met plaats), voor de suggesties bij
 * "Locatie / zaal". De bekende zalen (src/lib/data/bekende-locaties.js) voegt
 * het formulier zelf toe; dubbele haalt het formulier er ook uit.
 * @returns {Promise<{ locatie: string, plaats: string }[]>}
 */
export async function bestaandeLocaties() {
	return controleer(
		await supabase.from('events').select('locatie, plaats').not('plaats', 'is', null).not('locatie', 'is', null).limit(1000)
	);
}

/**
 * Een foto uit het formulier: een id uit de fotobibliotheek of een geüploade foto
 * ('upload-<uuid>', zie src/routes/admin/fotos). Leeg of onbekend = geen foto (null).
 */
export function leesAfbeelding(waarde) {
	const id = String(waarde ?? '').trim();
	return bibliotheekFoto(id) ? id : null;
}

/** "zaterdag" → "Zaterdag": netjes en hetzelfde als bestaande waarden. */
function hoofdletter(waarde) {
	return waarde ? waarde.charAt(0).toLocaleUpperCase('nl') + waarde.slice(1) : waarde;
}

export const MAX_TICKETS_PER_KEER = 50;
const MAX_CENT = 10_000_000; // € 100.000: alles daarboven is vrijwel zeker een tikfout

// ── Tijd: het formulier werkt in Nederlandse tijd, de database in UTC ──────

const amsterdam = new Intl.DateTimeFormat('en-GB', {
	timeZone: 'Europe/Amsterdam',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23'
});

function amsterdamDelen(datum) {
	return Object.fromEntries(amsterdam.formatToParts(datum).map((deel) => [deel.type, deel.value]));
}

/** Hoeveel ms loopt Amsterdam op dit moment voor op UTC (1 of 2 uur)? */
function verschilMetUtc(ms) {
	const d = amsterdamDelen(new Date(ms));
	const alsUtc = Date.UTC(+d.year, +d.month - 1, +d.day, +d.hour, +d.minute);
	return alsUtc - Math.floor(ms / 60_000) * 60_000;
}

/**
 * "2027-06-12T20:30" (Nederlandse tijd, uit <input type="datetime-local">)
 * → "2027-06-12T18:30:00.000Z". Houdt rekening met zomer- en wintertijd.
 * Geeft null bij een ongeldige datum.
 */
export function amsterdamNaarIso(waarde) {
	const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?$/.exec(String(waarde ?? '').trim());
	if (!m) return null;
	const [jaar, maand, dag, uur, minuut] = m.slice(1).map(Number);
	if (uur > 23 || minuut > 59) return null;

	const alsUtc = Date.UTC(jaar, maand - 1, dag, uur, minuut);
	const controle = new Date(alsUtc);
	if (controle.getUTCMonth() !== maand - 1 || controle.getUTCDate() !== dag) return null; // bv. 31 februari

	// Twee keer rekenen: het verschil kan rond de overgang naar zomertijd net anders zijn.
	let ms = alsUtc - verschilMetUtc(alsUtc);
	ms = alsUtc - verschilMetUtc(ms);
	return new Date(ms).toISOString();
}

/** "2027-06-12T18:30:00Z" → "2027-06-12T20:30", voor de waarde van het datumveld. */
export function isoNaarAmsterdamInvoer(iso) {
	const d = amsterdamDelen(new Date(iso));
	return `${d.year}-${d.month}-${d.day}T${d.hour}:${d.minute}`;
}

// ── Bedragen ──────────────────────────────────────────────────────────────

/** "12,50", "12.50", "€ 12" → 1250. Geeft null bij iets wat geen bedrag is. */
export function leesEuro(waarde) {
	const tekst = String(waarde ?? '')
		.replace(/€/g, '')
		.replace(/\s/g, '');
	const m = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(tekst);
	if (!m) return null;
	return Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
}

/** 1250 → "12,50", om een bedrag terug in een formulierveld te zetten. */
export function centNaarInvoer(cent) {
	return (cent / 100).toFixed(2).replace('.', ',');
}

// ── Formulieren ───────────────────────────────────────────────────────────

const tekst = (formData, naam) => String(formData.get(naam) ?? '').trim();

/**
 * Leest en controleert het eventformulier.
 * @param {FormData} formData
 * @param {{ oudeDatum?: string }} [opties]
 *   oudeDatum: de huidige datum van het event (bij bewerken). Blijft de datum
 *   gelijk, dan hoeft hij niet in de toekomst te liggen; anders kun je een
 *   voorbij event niet meer hernoemen.
 * @returns {{ fouten: Record<string, string>, waarden: Record<string, string>, gegevens: object | null }}
 */
export function leesEventFormulier(formData, { oudeDatum } = {}) {
	const waarden = {
		naam: tekst(formData, 'naam'),
		datum: tekst(formData, 'datum'),
		plaats: tekst(formData, 'plaats'),
		locatie: tekst(formData, 'locatie').replace(/\s+/g, ' '),
		slug: tekst(formData, 'slug').toLowerCase(),
		beschrijving: String(formData.get('beschrijving') ?? '')
			.replace(/\r\n/g, '\n')
			.trim(),
		website: tekst(formData, 'website'),
		afbeelding: tekst(formData, 'afbeelding'),
		seoTitel: tekst(formData, 'seo_titel').replace(/\s+/g, ' '),
		seoBeschrijving: tekst(formData, 'seo_beschrijving').replace(/\s+/g, ' '),
		// Vinkje: aangevinkt = 'ja', anders ontbreekt het veld
		zittend: formData.get('zittend') === 'ja',
		uitgelicht: formData.get('uitgelicht') === 'ja'
	};
	const fouten = {};

	if (waarden.beschrijving.length > 2000) fouten.beschrijving = 'Maximaal 2000 tekens.';
	if (waarden.seoTitel.length > 70) fouten.seoTitel = 'Maximaal 70 tekens (Google kapt langere titels af).';
	if (waarden.seoBeschrijving.length > 160) fouten.seoBeschrijving = 'Maximaal 160 tekens (Google kapt langere teksten af).';

	// Alleen https-links naar een echte site (geen javascript: of andere trucs)
	let website = null;
	if (waarden.website) {
		const metSchema = /^https?:\/\//i.test(waarden.website) ? waarden.website : `https://${waarden.website}`;
		try {
			const url = new URL(metSchema);
			if (url.protocol === 'http:') url.protocol = 'https:';
			if (!url.hostname.includes('.') || /\s/.test(waarden.website)) throw new Error();
			website = url.href;
		} catch {
			fouten.website = 'Dit is geen geldig webadres (bv. https://www.voorbeeld.nl).';
		}
		if (website && website.length > 500) fouten.website = 'Maximaal 500 tekens.';
	}

	if (!waarden.naam) fouten.naam = 'Vul een naam in.';
	else if (waarden.naam.length > 150) fouten.naam = 'Maximaal 150 tekens.';

	// Plaats: verplicht en alleen uit de CBS-lijst (src/lib/data/woonplaatsen.json).
	// "den bosch" mag ook: dat wordt de officiële schrijfwijze uit de lijst.
	const plaats = geldigePlaats(waarden.plaats);
	if (!waarden.plaats) fouten.plaats = 'Vul een plaats in.';
	else if (!plaats) fouten.plaats = 'Kies een plaats uit de lijst.';
	else waarden.plaats = plaats;

	// Locatie / zaal: optioneel, vrij te typen
	if (waarden.locatie.length > 150) fouten.locatie = 'Maximaal 150 tekens.';

	const datumIso = amsterdamNaarIso(waarden.datum);
	const datumOngewijzigd = oudeDatum && waarden.datum === isoNaarAmsterdamInvoer(oudeDatum);
	if (!datumIso) fouten.datum = 'Vul een geldige datum en tijd in.';
	else if (!datumOngewijzigd && Date.parse(datumIso) <= Date.now()) {
		fouten.datum = 'De datum moet in de toekomst liggen.';
	}

	// Leeg = automatisch uit de naam
	const slug = waarden.slug || maakSlug(waarden.naam);
	if (!slug) fouten.slug = 'Vul een slug in (kleine letters, cijfers en streepjes).';
	else if (slug.length > SLUG_MAX) fouten.slug = `Maximaal ${SLUG_MAX} tekens.`;
	else if (!SLUG_PATROON.test(slug)) {
		fouten.slug = 'Alleen kleine letters, cijfers en streepjes (niet aan het begin of eind).';
	}

	if (Object.keys(fouten).length > 0) return { fouten, waarden, gegevens: null };
	return {
		fouten,
		waarden,
		gegevens: {
			naam: waarden.naam,
			// Ongewijzigde datum: de oude waarde precies houden (inclusief seconden).
			datum: datumOngewijzigd ? oudeDatum : datumIso,
			plaats,
			locatie: waarden.locatie || null,
			slug,
			beschrijving: waarden.beschrijving || null,
			website,
			afbeelding: leesAfbeelding(waarden.afbeelding),
			zittend: waarden.zittend,
			seo_titel: waarden.seoTitel || null,
			seo_beschrijving: waarden.seoBeschrijving || null,
			uitgelicht: waarden.uitgelicht
		}
	};
}

/**
 * Leest en controleert het ticketformulier (toevoegen of bewerken).
 * @param {FormData} formData
 * @param {{ metAantal?: boolean }} [opties] metAantal: bij toevoegen
 */
export function leesTicketFormulier(formData, { metAantal = false } = {}) {
	const waarden = {
		dag: hoofdletter(tekst(formData, 'dag').replace(/\s+/g, ' ')),
		soort: tekst(formData, 'soort').replace(/\s+/g, ' '),
		inkoop: tekst(formData, 'inkoop'),
		verkoop: tekst(formData, 'verkoop'),
		...(metAantal ? { aantal: tekst(formData, 'aantal') } : {})
	};
	const fouten = {};

	// Dag mag leeg (eendaags event); soort is verplicht.
	if (waarden.dag.length > 40) fouten.dag = 'Maximaal 40 tekens.';
	if (!waarden.soort) fouten.soort = 'Vul de soort in, bv. "Regular", "VIP" of "Rij 3, stoel 12".';
	else if (waarden.soort.length > 100) fouten.soort = 'Maximaal 100 tekens.';

	const inkoop = leesEuro(waarden.inkoop);
	if (inkoop === null) fouten.inkoop = 'Vul een bedrag in, bv. 45 of 45,50 (0 mag).';
	else if (inkoop > MAX_CENT) fouten.inkoop = 'Dat bedrag is wel erg hoog; klopt het?';

	const verkoop = leesEuro(waarden.verkoop);
	if (verkoop === null || verkoop <= 0) fouten.verkoop = 'Vul een verkoopprijs hoger dan € 0 in.';
	else if (verkoop > MAX_CENT) fouten.verkoop = 'Dat bedrag is wel erg hoog; klopt het?';

	let aantal = 1;
	if (metAantal) {
		aantal = Number(waarden.aantal);
		if (!Number.isInteger(aantal) || aantal < 1 || aantal > MAX_TICKETS_PER_KEER) {
			fouten.aantal = `Kies een aantal van 1 tot en met ${MAX_TICKETS_PER_KEER}.`;
		}
	}

	if (Object.keys(fouten).length > 0) return { fouten, waarden, gegevens: null };
	return {
		fouten,
		waarden,
		// type vult de database zelf ("Zaterdag · Regular", zie supabase/fase10.sql)
		gegevens: { dag: waarden.dag || null, soort: waarden.soort, inkoopprijs_cent: inkoop, verkoopprijs_cent: verkoop, aantal }
	};
}

// ── Slug ──────────────────────────────────────────────────────────────────

/**
 * Geeft `basis` terug als die nog vrij is, anders basis-2, basis-3, …
 * @param {string} basis
 * @param {string | null} eigenId het event zelf (bij bewerken telt zijn eigen slug niet als bezet)
 */
export async function vrijeSlug(basis, eigenId = null) {
	const rijen = controleer(await supabase.from('events').select('id, slug').like('slug', `${basis}%`));
	const bezet = new Set(rijen.filter((rij) => rij.id !== eigenId).map((rij) => rij.slug));
	if (!bezet.has(basis)) return basis;
	for (let i = 2; ; i++) {
		if (!bezet.has(`${basis}-${i}`)) return `${basis}-${i}`;
	}
}

/** Is dit een databasefout omdat de slug al bestaat (unique constraint)? */
export function isDubbeleSlug(fout) {
	return fout?.code === '23505';
}
