// De diagonale strepen (sfeeraccent): vaste lijst, zodat ze er bij elke
// paginalading hetzelfde uitzien. Gebruikt door src/lib/Strepen.svelte en
// door scripts/maak-afbeeldingen.mjs (voor het deelplaatje).
//
// Elke streep schiet vanuit de hoek linksboven (0,0) onder 45° de pagina in.
// In een vierkant van 100×100:
//   dwars  = afstand haaks op de richting (negatief = meer naar boven/rechts)
//   begin  = waar hij begint, gemeten langs de richting vanaf de hoek
//   lengte = hoe lang, dikte = hoe breed
//   kleur  = 'merk' | 'helder' | 'oranje' | 'geel'
//   extra  = true: valt weg op kleine schermen (minder strepen op mobiel)

export const STREPEN = [
	{ dwars: -2, begin: -10, lengte: 92, dikte: 7, kleur: 'merk', dekking: 0.9 },
	{ dwars: 9, begin: -8, lengte: 64, dikte: 4, kleur: 'oranje', dekking: 0.85 },
	{ dwars: -13, begin: -6, lengte: 70, dikte: 5, kleur: 'helder', dekking: 0.75 },
	{ dwars: 18, begin: -12, lengte: 48, dikte: 9, kleur: 'geel', dekking: 0.7 },
	{ dwars: 3, begin: 30, lengte: 46, dikte: 2, kleur: 'oranje', dekking: 0.9, extra: true },
	{ dwars: -24, begin: -4, lengte: 40, dikte: 3, kleur: 'merk', dekking: 0.8 },
	{ dwars: 27, begin: -6, lengte: 34, dikte: 3, kleur: 'helder', dekking: 0.8, extra: true },
	{ dwars: -7, begin: 6, lengte: 54, dikte: 3, kleur: 'geel', dekking: 0.85, extra: true },
	{ dwars: 13, begin: 18, lengte: 52, dikte: 6, kleur: 'merk', dekking: 0.55, extra: true },
	{ dwars: -19, begin: 14, lengte: 30, dikte: 7, kleur: 'oranje', dekking: 0.6 },
	{ dwars: 35, begin: -4, lengte: 22, dikte: 5, kleur: 'oranje', dekking: 0.7, extra: true },
	{ dwars: -33, begin: -2, lengte: 26, dikte: 4, kleur: 'geel', dekking: 0.75, extra: true },
	{ dwars: 22, begin: 22, lengte: 24, dikte: 2, kleur: 'merk', dekking: 0.9, extra: true },
	{ dwars: -10, begin: 40, lengte: 30, dikte: 2, kleur: 'helder', dekking: 0.9, extra: true }
];

const r = (n) => Math.round(n * 100) / 100;

/**
 * Hoekpunten van een streep als parallellogram (schuin afgesneden uiteinden,
 * zodat het lijkt alsof hij ergens "uitschiet"). Coördinaten in 0–100.
 */
export function streepPunten({ dwars, begin, lengte, dikte }) {
	const s = Math.SQRT1_2;
	const d = [s, s]; // richting: naar rechtsonder
	const n = [s, -s]; // haaks daarop
	const midden = (t) => [n[0] * dwars + d[0] * t, n[1] * dwars + d[1] * t];
	const [ax, ay] = midden(begin);
	const [bx, by] = midden(begin + lengte);
	const h = dikte / 2;
	// Schuine afsnede: de "voorkant" schuift een stukje door langs de richting.
	const schuif = dikte * 0.9;
	return [
		[ax + n[0] * h, ay + n[1] * h],
		[bx + n[0] * h + d[0] * schuif, by + n[1] * h + d[1] * schuif],
		[bx - n[0] * h, by - n[1] * h],
		[ax - n[0] * h - d[0] * schuif, ay - n[1] * h - d[1] * schuif]
	]
		.map(([x, y]) => `${r(x)},${r(y)}`)
		.join(' ');
}
