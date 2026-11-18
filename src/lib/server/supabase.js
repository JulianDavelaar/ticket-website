// Eén Supabase-client voor de hele app.
// Dit bestand staat in een map `server/`, dus SvelteKit weigert het te bundelen
// in code die naar de browser gaat. De secret key blijft zo op de server.
import { createClient } from '@supabase/supabase-js';
import { error } from '@sveltejs/kit';
import { PUBLIC_SUPABASE_URL } from '$app/env/public';
import { SUPABASE_SECRET_KEY } from '$app/env/private';

export const supabase = createClient(PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, {
	// We gebruiken geen Supabase Auth, dus geen sessies bijhouden.
	auth: { persistSession: false, autoRefreshToken: false }
});

/**
 * Pakt het resultaat van een Supabase-query uit.
 * Bij een databasefout loggen we de details op de server en tonen we de
 * bezoeker een nette foutpagina.
 *
 * Gebruik: const events = controleer(await supabase.from('events').select('*'));
 */
export function controleer({ data, error: fout }) {
	if (fout) {
		console.error('Supabase-fout:', fout);
		error(500, 'Er ging iets mis bij het ophalen van de gegevens.');
	}
	return data;
}
