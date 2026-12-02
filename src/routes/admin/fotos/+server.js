// POST /admin/fotos: een geplakte of gekozen foto opslaan (zie FotoKiezer.svelte).
// Alleen voor de ingelogde admin (src/hooks.server.js beschermt alles onder /admin).
// Verwacht multipart met 'groot' en 'klein' (al verkleind door de browser).
// Antwoord: { waarde: 'upload-<uuid>' } of { melding } met een foutstatus.
import { json } from '@sveltejs/kit';
import { bewaarFoto, herkenType, MAX_BYTES } from '#lib/server/fotos.js';

async function leesBestand(formData, veld) {
	const bestand = formData.get(veld);
	if (!(bestand instanceof File) || bestand.size === 0) return { fout: 'Geen foto ontvangen.' };
	if (bestand.size > MAX_BYTES) return { fout: 'Deze foto is te groot (max. 2 MB na verkleinen).' };
	const bytes = new Uint8Array(await bestand.arrayBuffer());
	const type = herkenType(bytes);
	if (!type) return { fout: 'Dit is geen foto (alleen WebP, JPG of PNG).' };
	return { bytes, type };
}

export async function POST({ request }) {
	let formData;
	try {
		formData = await request.formData();
	} catch {
		return json({ melding: 'Ongeldig verzoek.' }, { status: 400 });
	}

	const groot = await leesBestand(formData, 'groot');
	if (groot.fout) return json({ melding: groot.fout }, { status: 400 });
	const klein = await leesBestand(formData, 'klein');
	if (klein.fout) return json({ melding: klein.fout }, { status: 400 });

	try {
		const waarde = await bewaarFoto(groot, klein);
		return json({ waarde });
	} catch (fout) {
		console.error('[fotos] uploaden mislukt:', fout);
		return json({ melding: 'Opslaan bij Supabase mislukte. Probeer het opnieuw.' }, { status: 502 });
	}
}
