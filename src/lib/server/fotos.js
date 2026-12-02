// Zelf geplakte/geüploade foto's uit de admin, in Supabase Storage.
// De browser verkleint de foto eerst (groot ≤ 1600 px, klein 480 px); hier
// controleren we alleen of het echt een afbeelding is en slaan we hem op.
// Bestanden: eventfotos/<uuid> en eventfotos/<uuid>-klein (zonder extensie;
// het content-type staat bij het bestand).
import { SUPABASE_URL } from '$app/env/private';
import { supabase } from './supabase.js';

export const BUCKET = 'eventfotos';
export const MAX_BYTES = 2 * 1024 * 1024; // per bestand, na verkleinen in de browser

/** Het type aan de eerste bytes herkennen (niet aan wat de browser zegt). */
export function herkenType(bytes) {
	const tekst = (van, tot) => String.fromCharCode(...bytes.subarray(van, tot));
	if (bytes.length > 12 && tekst(0, 4) === 'RIFF' && tekst(8, 12) === 'WEBP') return 'image/webp';
	if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
	if (bytes.length > 8 && tekst(1, 4) === 'PNG') return 'image/png';
	return null;
}

/** Publieke URL van een bestand in de bucket. */
export function publiekeUrl(naam) {
	return `${SUPABASE_URL.replace(/\/+$/, '')}/storage/v1/object/public/${BUCKET}/${naam}`;
}

let bucketGecontroleerd = false;

/** Maakt de (openbare) bucket aan als hij nog niet bestaat. Eén keer per serverstart. */
async function zorgVoorBucket() {
	if (bucketGecontroleerd) return;
	const { data } = await supabase.storage.getBucket(BUCKET);
	if (!data) {
		const { error } = await supabase.storage.createBucket(BUCKET, {
			public: true,
			fileSizeLimit: MAX_BYTES,
			allowedMimeTypes: ['image/webp', 'image/jpeg', 'image/png']
		});
		// "already exists" kan als twee uploads tegelijk de bucket aanmaken
		if (error && !/exist/i.test(error.message)) throw error;
	}
	bucketGecontroleerd = true;
}

/**
 * Slaat een foto op (groot en klein) en geeft de waarde voor de database terug.
 * @param {{ bytes: Uint8Array, type: string }} groot
 * @param {{ bytes: Uint8Array, type: string }} klein
 * @returns {Promise<string>} 'upload-<uuid>'
 */
export async function bewaarFoto(groot, klein) {
	await zorgVoorBucket();
	const uuid = crypto.randomUUID();
	for (const [naam, bestand] of [
		[uuid, groot],
		[`${uuid}-klein`, klein]
	]) {
		const { error } = await supabase.storage.from(BUCKET).upload(naam, bestand.bytes, {
			contentType: bestand.type,
			cacheControl: '31536000', // een jaar: een uuid verandert nooit van inhoud
			upsert: false
		});
		if (error) throw error;
	}
	return `upload-${uuid}`;
}
