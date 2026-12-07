// /admin/events/nieuw – een event aanmaken. Daarna door naar het event om tickets toe te voegen.
import { fail, redirect } from '@sveltejs/kit';
import { supabase } from '#lib/server/supabase.js';
import {
	leesEventFormulier,
	vrijeSlug,
	isDubbeleSlug,
	isoNaarAmsterdamInvoer,
	bekendeEnBestaandeNamen,
	bestaandeLocaties
} from '#lib/server/admin-events.js';

export async function load() {
	return {
		minDatum: isoNaarAmsterdamInvoer(new Date().toISOString()),
		// Suggesties bij "Naam": bekende festivals/locaties + bestaande events
		naamSuggesties: await bekendeEnBestaandeNamen(),
		// Suggesties bij "Locatie / zaal": zalen die al bij events zijn ingevuld
		bestaandeLocaties: await bestaandeLocaties()
	};
}

export const actions = {
	default: async ({ request }) => {
		const { fouten, waarden, gegevens } = leesEventFormulier(await request.formData());
		if (!gegevens) return fail(400, { fouten, waarden });

		gegevens.slug = await vrijeSlug(gegevens.slug);

		const { data, error: fout } = await supabase.from('events').insert(gegevens).select('id').single();
		if (fout) {
			if (isDubbeleSlug(fout)) {
				return fail(409, { waarden, fouten: { slug: 'Deze slug is net door een ander event in gebruik genomen. Probeer het opnieuw.' } });
			}
			console.error('[admin/events] aanmaken mislukt:', fout);
			return fail(500, { waarden, fouten: {}, melding: 'Opslaan is mislukt. Probeer het opnieuw.' });
		}

		redirect(303, `/admin/events/${data.id}?nieuw`);
	}
};
