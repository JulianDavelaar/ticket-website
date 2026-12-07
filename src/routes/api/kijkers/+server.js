// POST /api/kijkers  { event_id }  →  { nu: <aantal> }
// De eventpagina meldt zich hiermee elke 30 seconden. Het antwoord is het echte
// aantal verschillende bezoekers dat het event de afgelopen 2 minuten bekeek
// (zie supabase/fase15.sql). Geen persoonsgegevens: alleen een willekeurige
// code per browser in een cookie.
import { json } from '@sveltejs/kit';
import { supabase } from '#lib/server/supabase.js';
import { isUuid } from '#lib/server/winkelwagen.js';

const COOKIE = 'tm_bezoeker';

export async function POST({ request, cookies }) {
	let eventId;
	try {
		eventId = (await request.json())?.event_id;
	} catch {
		return json({ nu: null }, { status: 400 });
	}
	if (!isUuid(eventId)) return json({ nu: null }, { status: 400 });

	let bezoeker = cookies.get(COOKIE);
	if (!bezoeker || !/^[0-9a-f-]{16,64}$/.test(bezoeker)) {
		bezoeker = crypto.randomUUID();
		cookies.set(COOKIE, bezoeker, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 });
	}

	const { data, error } = await supabase.rpc('meld_kijker', { p_event: eventId, p_bezoeker: bezoeker });
	if (error) {
		// Teller is een extraatje: bij een fout tonen we gewoon niets.
		console.error('[kijkers] mislukt:', error.message);
		return json({ nu: null });
	}
	return json({ nu: data });
}
