// /admin/events/nieuw – een event aanmaken in twee stappen:
//
// 1. "maak": je geeft de naam, een foto en de prijs. De AI zoekt de rest op
//    (datum, plaats, zaal, website) en schrijft de beschrijving en SEO-teksten.
// 2. "opslaan": je ziet het concept in het gewone eventformulier, past aan wat
//    niet klopt en klikt op "Zet online". Het event en de tickets worden in één
//    keer aangemaakt.
//
// Geen AI (geen key) of liever zelf? /admin/events/nieuw?handmatig toont meteen
// het lege formulier (stap 2).
import { fail, redirect } from '@sveltejs/kit';
import { supabase } from '#lib/server/supabase.js';
import {
	leesEventFormulier,
	leesTicketFormulier,
	leesEuro,
	leesAfbeelding,
	vrijeSlug,
	isDubbeleSlug,
	isoNaarAmsterdamInvoer,
	bekendeEnBestaandeNamen,
	bestaandeLocaties,
	MAX_TICKETS_PER_KEER
} from '#lib/server/admin-events.js';
import { maakListing, AI_BESCHIKBAAR } from '#lib/server/ai-listing.js';
import { maakSlug } from '#lib/slug.js';
import { eventsMetTekst, dubbeleTeksten } from '#lib/server/unieke-teksten.js';

// De AI zoekt op internet; dat kan een minuut duren. Vercel mag er tot 5 minuten over doen.
export const config = { maxDuration: 300 };

export async function load({ url }) {
	return {
		aiBeschikbaar: AI_BESCHIKBAAR,
		handmatig: url.searchParams.has('handmatig') || !AI_BESCHIKBAAR,
		minDatum: isoNaarAmsterdamInvoer(new Date().toISOString()),
		// Suggesties bij "Naam": bekende festivals/locaties + bestaande events
		naamSuggesties: await bekendeEnBestaandeNamen(),
		// Suggesties bij "Locatie / zaal": zalen die al bij events zijn ingevuld
		bestaandeLocaties: await bestaandeLocaties()
	};
}

const tekst = (formData, naam) => String(formData.get(naam) ?? '').trim();

export const actions = {
	// Stap 1: AI maakt een concept
	maak: async ({ request }) => {
		const formData = await request.formData();
		const invoer = {
			naam: tekst(formData, 'naam'),
			afbeelding: tekst(formData, 'afbeelding'),
			prijs: tekst(formData, 'prijs'),
			aantal: tekst(formData, 'aantal') || '1',
			extra: tekst(formData, 'extra').slice(0, 500)
		};
		const fouten = {};
		if (!invoer.naam) fouten.naam = 'Vul de naam van het event in.';
		else if (invoer.naam.length > 150) fouten.naam = 'Maximaal 150 tekens.';
		const prijs = leesEuro(invoer.prijs);
		if (prijs === null || prijs <= 0) fouten.prijs = 'Vul een prijs in, bv. 85 of 85,50.';
		const aantal = Number(invoer.aantal);
		if (!Number.isInteger(aantal) || aantal < 1 || aantal > MAX_TICKETS_PER_KEER) {
			fouten.aantal = `Kies een aantal van 1 tot en met ${MAX_TICKETS_PER_KEER}.`;
		}
		if (Object.keys(fouten).length > 0) return fail(400, { stap: 'invoer', invoer, fouten });

		const resultaat = await maakListing(invoer);
		if ('melding' in resultaat) return fail(502, { stap: 'invoer', invoer, fouten: {}, melding: resultaat.melding });

		const l = resultaat.listing;
		return {
			stap: 'controle',
			ai: { zekerheid: l.zekerheid, opmerkingen: l.opmerkingen },
			waarden: {
				naam: l.naam || invoer.naam,
				datum: l.datum,
				plaats: l.plaats,
				locatie: l.locatie,
				slug: maakSlug(l.naam || invoer.naam),
				beschrijving: l.beschrijving,
				website: l.website,
				afbeelding: leesAfbeelding(invoer.afbeelding) ?? '',
				zittend: l.zittend,
				seoTitel: l.seoTitel,
				seoBeschrijving: l.seoBeschrijving
			},
			ticketWaarden: { dag: l.ticketDag, soort: l.ticketSoort, inkoop: '', verkoop: invoer.prijs, aantal: String(aantal) },
			fouten: {},
			ticketFouten: {}
		};
	},

	// Stap 2: event + tickets opslaan
	opslaan: async ({ request }) => {
		const formData = await request.formData();
		// Notitie van de AI weer meesturen, zodat hij na een foutmelding blijft staan
		const ai = tekst(formData, 'ai_zekerheid')
			? { zekerheid: tekst(formData, 'ai_zekerheid'), opmerkingen: tekst(formData, 'ai_opmerkingen') }
			: null;

		const event = leesEventFormulier(formData);
		const ticket = leesTicketFormulier(formData, { metAantal: true });
		const terug = (status, extra = {}) =>
			fail(status, {
				stap: 'controle',
				ai,
				waarden: event.waarden,
				ticketWaarden: ticket.waarden,
				fouten: event.fouten,
				ticketFouten: ticket.fouten,
				...extra
			});
		if (!event.gegevens || !ticket.gegevens) {
			return terug(400, { melding: 'Niet alles is goed ingevuld. Kijk de rode meldingen hieronder na.' });
		}

		// Geen (bijna) dezelfde teksten als een ander event (zie src/lib/server/unieke-teksten.js)
		const dubbel = dubbeleTeksten(event.waarden, await eventsMetTekst());
		if (Object.keys(dubbel).length > 0) {
			return terug(400, {
				fouten: { ...event.fouten, ...dubbel },
				melding: 'Een tekst lijkt te veel op die van een ander event. Kijk de rode meldingen na.'
			});
		}

		event.gegevens.slug = await vrijeSlug(event.gegevens.slug);
		const { data, error: fout } = await supabase.from('events').insert(event.gegevens).select('id').single();
		if (fout) {
			if (isDubbeleSlug(fout)) {
				return terug(409, { fouten: { slug: 'Deze slug is net door een ander event in gebruik genomen. Probeer het opnieuw.' } });
			}
			console.error('[admin/events] aanmaken mislukt:', fout);
			return terug(500, { melding: 'Opslaan is mislukt. Probeer het opnieuw.' });
		}

		const { aantal, ...ticketGegevens } = ticket.gegevens;
		const rijen = Array.from({ length: aantal }, () => ({ ...ticketGegevens, event_id: data.id }));
		const { error: ticketFout } = await supabase.from('tickets').insert(rijen);
		if (ticketFout) {
			// Het event staat er al; de tickets kun je op de eventpagina alsnog toevoegen.
			console.error('[admin/events] tickets aanmaken mislukt:', ticketFout);
			redirect(303, `/admin/events/${data.id}?nieuw&ticketsMislukt`);
		}

		redirect(303, `/admin/events/${data.id}?nieuw`);
	}
};
