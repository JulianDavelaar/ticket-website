// Maakt alle afgeleide afbeeldingen opnieuw aan. Draai na een nieuw logo,
// een kleurwijziging of nieuwe stockfoto's:
//
//   node scripts/maak-afbeeldingen.mjs          (alles)
//   node scripts/maak-afbeeldingen.mjs logo     (alleen logo-afbeeldingen)
//   node scripts/maak-afbeeldingen.mjs fotos    (alleen stockfoto's)
//
// Bron:
//   static/logo.svg                    het logo (lijnwerk, fill="currentColor")
//   src/thema.css                      de kleuren
//   scripts/stock-origineel/<naam>.jpg originele foto's (niet in git); <naam> = bestandsnaam
//                                      in afbeeldingen.js zonder .webp
//   src/lib/afbeeldingen.js            welke foto's er zijn (PLEKKEN en FOTOBIBLIOTHEEK)
//
// Resultaat (komt wél in git, zodat Vercel niets hoeft te maken):
//   static/favicon.svg, static/favicon-32.png, static/apple-touch-icon.png
//   static/og-image.png                deelplaatje voor WhatsApp, Facebook enz.
//   static/mail-logo.png               logo in de mails (mail-apps tonen geen SVG)
//   static/images/<naam>.webp          foto groot (max 1600 px, ≤ 200 KB)
//   static/images/klein/<naam>.webp    foto klein (480 breed), voor telefoons, kaarten en de admin
//
// Nodig: sharp (staat in devDependencies).

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { STREPEN, streepPunten } from '../src/lib/strepen.js';
import { PLEKKEN, FOTOBIBLIOTHEEK } from '../src/lib/afbeeldingen.js';
import { BEDRIJFSGEGEVENS } from '../src/lib/bedrijfsgegevens.js';

const root = path.resolve(import.meta.dirname, '..');
const pad = (...delen) => path.join(root, ...delen);
const wat = process.argv[2] ?? 'alles';

// ── Kleuren uit thema.css ───────────────────────────────────────────────
const themaCss = fs.readFileSync(pad('src/thema.css'), 'utf8');
const kleur = (naam) => {
	const m = new RegExp(`--${naam}:\\s*(#[0-9a-fA-F]{6})`).exec(themaCss);
	if (!m) throw new Error(`Kleur --${naam} niet gevonden in src/thema.css`);
	return m[1];
};
const K = {
	merk: kleur('kleur-merk'),
	helder: kleur('kleur-merk-helder'),
	oranje: kleur('kleur-oranje-fel'),
	geel: kleur('kleur-geel')
};

// ── Logo ────────────────────────────────────────────────────────────────
const logoSvg = fs.readFileSync(pad('static/logo.svg'), 'utf8');
const [vx, vy, vb, vh] = /viewBox="([^"]+)"/.exec(logoSvg)[1].split(/\s+/).map(Number);
const logoBinnen = logoSvg
	.replace(/^[\s\S]*?<svg[^>]*>/, '')
	.replace(/<\/svg>\s*$/, '')
	.replace(/<metadata[\s\S]*?<\/metadata>/g, ''); // herkomst-gegevens (bv. C2PA) zijn niet nodig

/** Het logo als <g>, in een vak van `maat` breed/hoog met middelpunt (cx, cy). */
function logoGroep(cx, cy, maat, vulling) {
	const schaal = maat / Math.max(vb, vh);
	const x = cx - (vb * schaal) / 2 - vx * schaal;
	const y = cy - (vh * schaal) / 2 - vy * schaal;
	return `<g transform="translate(${x} ${y}) scale(${schaal})" style="color:${vulling}" fill="${vulling}">${logoBinnen}</g>`;
}

/** Vierkant icoon: blauw vlak (rond of afgerond) met het logo in wit. */
function icoonSvg(maat, { vorm = 'afgerond' } = {}) {
	const achtergrond =
		vorm === 'rond'
			? `<circle cx="${maat / 2}" cy="${maat / 2}" r="${maat / 2}" fill="${K.merk}"/>`
			: vorm === 'vol'
				? `<rect width="${maat}" height="${maat}" fill="${K.merk}"/>`
				: `<rect width="${maat}" height="${maat}" rx="${maat * 0.22}" fill="${K.merk}"/>`;
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${maat}" height="${maat}" viewBox="0 0 ${maat} ${maat}">${achtergrond}${logoGroep(maat / 2, maat * (vorm === 'rond' ? 0.5 : 0.52), maat * (vorm === 'rond' ? 0.7 : 0.8), '#ffffff')}</svg>`;
}

function strepenGroep(transform, opties = {}) {
	const kleuren = { merk: K.helder, helder: '#7ea2ff', oranje: K.oranje, geel: K.geel };
	return `<g transform="${transform}">${STREPEN.map(
		(s) =>
			`<polygon points="${streepPunten(s)}" fill="${kleuren[s.kleur]}" fill-opacity="${s.dekking * (opties.dekking ?? 1)}"/>`
	).join('')}</g>`;
}

async function maakLogoAfbeeldingen() {
	// favicon.svg: klein en vector
	const faviconSvg = icoonSvg(64);
	fs.writeFileSync(pad('static/favicon.svg'), faviconSvg);
	await sharp(Buffer.from(icoonSvg(256))).resize(32, 32).png().toFile(pad('static/favicon-32.png'));
	// iPhone: geen transparantie, iOS rondt de hoeken zelf af
	await sharp(Buffer.from(icoonSvg(720, { vorm: 'vol' })))
		.resize(180, 180)
		.png()
		.toFile(pad('static/apple-touch-icon.png'));
	// Mail: rond blauw logo, 2× zo groot als getoond (scherp op telefoons)
	await sharp(Buffer.from(icoonSvg(512, { vorm: 'rond' })))
		.resize(112, 112)
		.png()
		.toFile(pad('static/mail-logo.png'));

	// Deelplaatje 1200×630
	const B = 1200;
	const H = 630;
	const naam = BEDRIJFSGEGEVENS.handelsnaam;
	const titel = BEDRIJFSGEGEVENS.heroTitel;
	const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
	const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="${H}" viewBox="0 0 ${B} ${H}">
		<rect width="${B}" height="${H}" fill="${K.merk}"/>
		${strepenGroep(`translate(${B + 90} -60) scale(-6.4 6.4)`, { dekking: 0.95 })}
		<circle cx="215" cy="315" r="150" fill="#ffffff" fill-opacity="0.08"/>
		${logoGroep(215, 318, 236, '#ffffff')}
		<text x="400" y="290" font-family="Segoe UI, Arial, sans-serif" font-size="84" font-weight="800" fill="#ffffff">${esc(naam)}</text>
		<text x="404" y="360" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="600" fill="#ffffff" fill-opacity="0.9">${esc(titel)}</text>
	</svg>`;
	await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(pad('static/og-image.png'));
	console.log('✓ logo-afbeeldingen');
}

// ── Stockfoto's ─────────────────────────────────────────────────────────
async function maakFotos() {
	fs.mkdirSync(pad('static/images/klein'), { recursive: true });
	// Alle afbeeldingen uit afbeeldingen.js, elk bestand één keer
	const perBestand = new Map();
	for (const foto of [...Object.values(PLEKKEN), ...FOTOBIBLIOTHEEK]) {
		if (foto?.bestand && !perBestand.has(foto.bestand)) perBestand.set(foto.bestand, foto);
	}
	for (const foto of perBestand.values()) {
		const naam = path.basename(foto.bestand).replace(/\.[a-z0-9]+$/i, '');
		const bron = ['jpg', 'jpeg', 'png', 'webp']
			.map((ext) => pad('scripts/stock-origineel', `${naam}.${ext}`))
			.find((p) => fs.existsSync(p));
		if (!bron) {
			console.warn(`- ${foto.bestand}: geen origineel in scripts/stock-origineel/ (bestaand bestand blijft staan)`);
			continue;
		}
		if (foto.bestand !== `${naam}.webp`) {
			console.warn(`! ${foto.bestand}: het script maakt ${naam}.webp; zet dat als bestand in afbeeldingen.js`);
		}
		// Groot: kwaliteit omlaag tot het onder de 200 KB past
		let kwaliteit = 78;
		let groot;
		do {
			groot = await sharp(bron)
				.rotate()
				.resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
				.webp({ quality: kwaliteit, effort: 6 })
				.toBuffer({ resolveWithObject: true });
			kwaliteit -= 6;
		} while (groot.data.length > 200 * 1024 && kwaliteit > 30);
		fs.writeFileSync(pad('static/images', `${naam}.webp`), groot.data);

		const klein = await sharp(bron)
			.rotate()
			.resize({ width: 480, withoutEnlargement: true })
			.webp({ quality: 72, effort: 6 })
			.toBuffer({ resolveWithObject: true });
		fs.writeFileSync(pad('static/images/klein', `${naam}.webp`), klein.data);

		console.log(
			`✓ ${naam}: ${groot.info.width}×${groot.info.height} ${Math.round(groot.data.length / 1024)} KB, ` +
				`klein ${klein.info.width}×${klein.info.height} ${Math.round(klein.data.length / 1024)} KB` +
				(groot.info.width !== foto.breedte || groot.info.height !== foto.hoogte
					? `  ← zet breedte/hoogte in afbeeldingen.js op ${groot.info.width}×${groot.info.height} (en klein: 'klein/${naam}.webp')`
					: '')
		);
	}
}

if (wat === 'alles' || wat === 'logo') await maakLogoAfbeeldingen();
if (wat === 'alles' || wat === 'fotos') await maakFotos();
