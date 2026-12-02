// GET /fotos/<uuid>.webp of /fotos/<uuid>-klein.webp: stuurt door naar het bestand
// in Supabase Storage (zie src/lib/server/fotos.js). Zo staat in de database en in
// de HTML alleen een kort, eigen pad, en hoeft de browser het Supabase-adres niet te kennen.
import { error } from '@sveltejs/kit';
import { publiekeUrl } from '#lib/server/fotos.js';

const PATROON = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?:-klein)?)\.webp$/;

export function GET({ params }) {
	const naam = PATROON.exec(params.bestand)?.[1];
	if (!naam) error(404, 'Foto niet gevonden.');
	return new Response(null, {
		status: 302,
		headers: {
			location: publiekeUrl(naam),
			// De inhoud van een uuid verandert nooit: de doorverwijzing mag een dag bewaard worden.
			'cache-control': 'public, max-age=86400'
		}
	});
}
