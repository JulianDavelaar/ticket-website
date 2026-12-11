// Unieke teksten: geen twee events met (bijna) dezelfde beschrijving, SEO-titel
// of Google-omschrijving. Google ziet dubbele teksten als "duplicate content" en
// laat dan vaak maar één van de pagina's zien, dus elke listing moet zijn eigen tekst
// hebben.
//
// Gebruikt door:
// - de AI-knop (src/lib/server/ai-listing.js): krijgt de teksten van vergelijkbare
//   events te zien en schrijft opnieuw als zijn tekst er te veel op lijkt;
// - het opslaan in /admin/events (nieuw en bewerken): weigert dubbele teksten.
import { supabase, controleer } from './supabase.js';

/** Vanaf deze overeenkomst (0 tot 1) telt een beschrijving als "bijna hetzelfde". */
export const MAX_GELIJKENIS = 0.3;

const STOPWOORDEN = new Set(
	'de het een en van in op voor met is je jij jouw je te aan bij om naar als ook of dat die dit er niet nog maar wordt zijn tickets ticket'.split(
		' '
	)
);

/** "Lowlands 2027!" → ["lowlands", "2027"] */
function woorden(tekst) {
	return String(tekst ?? '')
		.toLocaleLowerCase('nl')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.split(/[^a-z0-9]+/)
		.filter(Boolean);
}

/** Groepjes van drie opeenvolgende woorden ("shingles"). */
function drietallen(tekst) {
	const w = woorden(tekst);
	const set = new Set();
	for (let i = 0; i + 2 < w.length; i++) set.add(`${w[i]} ${w[i + 1]} ${w[i + 2]}`);
	return set;
}

/**
 * Hoeveel lijken twee teksten op elkaar? 0 = niets gemeen, 1 = dezelfde tekst.
 * Telt de gedeelde groepjes van drie woorden (Jaccard), zodat een paar dezelfde
 * losse woorden (eventnaam, plaats) niet meteen als kopie tellen.
 */
export function gelijkenis(a, b) {
	const x = drietallen(a);
	const y = drietallen(b);
	if (x.size === 0 || y.size === 0) return 0;
	let gedeeld = 0;
	for (const d of x) if (y.has(d)) gedeeld++;
	return gedeeld / (x.size + y.size - gedeeld);
}

const vergelijkbaar = (a, b) => String(a ?? '').trim().toLocaleLowerCase('nl').replace(/\s+/g, ' ') === String(b ?? '').trim().toLocaleLowerCase('nl').replace(/\s+/g, ' ');

/** Eerste zin van een tekst, voor de check "niet dezelfde opening". */
function eersteZin(tekst) {
	return String(tekst ?? '').trim().split(/(?<=[.!?])\s/)[0] ?? '';
}

/**
 * Alle events met tekst, behalve het event zelf (bij bewerken).
 * @param {string | null} [zonderId]
 */
export async function eventsMetTekst(zonderId = null) {
	let vraag = supabase.from('events').select('id, naam, plaats, locatie, slug, beschrijving, seo_titel, seo_beschrijving').limit(2000);
	if (zonderId) vraag = vraag.neq('id', zonderId);
	return controleer(await vraag);
}

/**
 * De events die het meest op dit event lijken (zelfde naam/woorden in de naam,
 * zelfde plaats of zaal), met tekst. Die krijgt de AI te zien.
 * @param {{ naam: string, plaats?: string }} event
 * @param {Awaited<ReturnType<typeof eventsMetTekst>>} alle
 */
export function vergelijkbareEvents(event, alle, max = 6) {
	const naamWoorden = new Set(woorden(event.naam).filter((w) => !STOPWOORDEN.has(w) && !/^\d+$/.test(w)));
	return alle
		.filter((e) => e.beschrijving || e.seo_titel || e.seo_beschrijving)
		.map((e) => {
			let score = 0;
			for (const w of woorden(e.naam)) if (naamWoorden.has(w)) score += 3;
			if (event.plaats && vergelijkbaar(e.plaats, event.plaats)) score += 1;
			return { e, score };
		})
		.filter(({ score }) => score > 0)
		.sort((a, b) => b.score - a.score)
		.slice(0, max)
		.map(({ e }) => e);
}

/**
 * Controleert of de teksten van een event uniek zijn ten opzichte van de rest.
 * @param {{ beschrijving?: string | null, seoTitel?: string | null, seoBeschrijving?: string | null }} teksten
 * @param {Awaited<ReturnType<typeof eventsMetTekst>>} anderen
 * @returns {{ beschrijving?: string, seoTitel?: string, seoBeschrijving?: string }} per veld wat er mis is
 */
export function dubbeleTeksten({ beschrijving, seoTitel, seoBeschrijving }, anderen) {
	const fouten = {};
	for (const e of anderen) {
		if (seoTitel && !fouten.seoTitel && vergelijkbaar(seoTitel, e.seo_titel)) {
			fouten.seoTitel = `Deze titel gebruikt "${e.naam}" al. Maak hem uniek, bv. met de dag, het jaar of de plaats.`;
		}
		if (seoBeschrijving && !fouten.seoBeschrijving && (vergelijkbaar(seoBeschrijving, e.seo_beschrijving) || gelijkenis(seoBeschrijving, e.seo_beschrijving) >= 0.5)) {
			fouten.seoBeschrijving = `Deze omschrijving lijkt (bijna) precies op die van "${e.naam}". Schrijf een eigen versie.`;
		}
		if (beschrijving && !fouten.beschrijving) {
			if (gelijkenis(beschrijving, e.beschrijving) >= MAX_GELIJKENIS) {
				fouten.beschrijving = `Deze beschrijving lijkt te veel op die van "${e.naam}". Google laat dan vaak maar één van de twee zien: herschrijf hem.`;
			} else if (eersteZin(beschrijving).length > 25 && vergelijkbaar(eersteZin(beschrijving), eersteZin(e.beschrijving))) {
				fouten.beschrijving = `De eerste zin is hetzelfde als bij "${e.naam}". Begin anders.`;
			}
		}
	}
	return fouten;
}
