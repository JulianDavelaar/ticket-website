// Draait vanuit paseo.json bij het aanmaken en opruimen van een worktree.
//
//   node scripts/paseo-worktree.mjs setup       kopieert .env uit de hoofdcheckout
//   node scripts/paseo-worktree.mjs teardown    verwijdert die kopie weer
//
// Waarom: een nieuwe worktree is een verse checkout, en .env staat in .gitignore. Zonder .env
// stopt de app meteen bij het eerste verzoek. Bij het opruimen halen we de kopie weer weg, zodat
// er geen sleutels achterblijven in een map die Paseo laat staan (dat doet hij bij een worktree
// met onafgemaakt werk).
//
// Paseo zet PASEO_SOURCE_CHECKOUT_PATH op de hoofdcheckout en PASEO_WORKTREE_PATH op de worktree.
import { copyFileSync, existsSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BESTANDEN = ['.env', '.env.local'];

const stand = process.argv[2];
if (stand !== 'setup' && stand !== 'teardown') {
	console.error('[paseo-worktree] gebruik: node scripts/paseo-worktree.mjs setup|teardown');
	process.exit(1);
}

const bron = process.env.PASEO_SOURCE_CHECKOUT_PATH ?? process.env.PASEO_ROOT_PATH;
const doel = process.env.PASEO_WORKTREE_PATH ?? process.cwd();

// Veiligheidsgrens: in de hoofdcheckout zelf doen we niets. Een teardown daar zou je echte
// .env weggooien.
if (!bron || resolve(bron) === resolve(doel)) {
	console.log('[paseo-worktree] dit is de hoofdcheckout, niet een worktree; niets gedaan');
	process.exit(0);
}

if (stand === 'setup') {
	for (const naam of BESTANDEN) {
		const van = join(bron, naam);
		const naar = join(doel, naam);

		if (!existsSync(van)) {
			console.log(`[paseo-worktree] ${naam} staat niet in de hoofdcheckout, overgeslagen`);
			continue;
		}
		if (existsSync(naar)) {
			console.log(`[paseo-worktree] ${naam} bestaat al in de worktree, niet overschreven`);
			continue;
		}

		copyFileSync(van, naar);
		console.log(`[paseo-worktree] ${naam} gekopieerd uit de hoofdcheckout`);
	}

	console.log(
		'[paseo-worktree] let op: PUBLIC_BASE_URL wijst nog naar de tunnel van de hoofdcheckout.\n' +
			'                Start je het script "tunnel", dan wordt hij automatisch bijgewerkt.'
	);
} else {
	for (const naam of BESTANDEN) {
		const pad = join(doel, naam);
		if (!existsSync(pad)) continue;

		rmSync(pad, { force: true });
		console.log(`[paseo-worktree] ${naam} uit de worktree verwijderd`);
	}
}
