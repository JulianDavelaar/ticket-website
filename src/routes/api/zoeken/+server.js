// /api/zoeken – compacte lijst van alle events met beschikbare tickets, voor de
// suggesties onder de zoekbalk (src/lib/Zoekbalk.svelte). De browser haalt dit
// één keer op en filtert zelf tijdens het typen, zodat de suggesties direct verschijnen.
import { json } from '@sveltejs/kit';
import { haalKomendeEventsOp } from '#lib/server/events.js';

export async function GET({ setHeaders }) {
	const events = (await haalKomendeEventsOp())
		.filter((event) => event.aantalBeschikbaar > 0)
		.map(({ naam, slug, datum, locatie, vanafCent }) => ({ naam, slug, datum, locatie, vanafCent }));

	// Een minuut bewaren is ruim genoeg: wie klikt, ziet op de eventpagina altijd de actuele stand.
	setHeaders({ 'cache-control': 'public, max-age=60' });
	return json(events);
}
