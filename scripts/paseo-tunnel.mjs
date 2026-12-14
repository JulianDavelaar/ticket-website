// Start een cloudflared quick tunnel en zet de URL meteen in .env als PUBLIC_BASE_URL.
//
// Waarom: Mollie moet de app kunnen bereiken voor de webhook, en een quick tunnel krijgt bij
// elke start een nieuwe URL. Dat handmatig in .env plakken was de vervelendste stap bij het
// testen van betalingen (zie README, "Testbetalingen doen"). Dit script doet het voor je;
// Vite herstart de dev-server daarna vanzelf.
//
// Draaien:  node scripts/paseo-tunnel.mjs   (of het Paseo-script "tunnel")
// Stoppen:  Ctrl+C. De URL blijft dan in .env staan, maar werkt niet meer.
import { spawn } from 'node:child_process';
import { createConnection } from 'node:net';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const ENV_BESTAND = '.env';
const SLEUTEL = 'PUBLIC_BASE_URL';

/** Luistert er iets op deze poort? Zo weten we op welke poort de dev-server draait. */
function luistert(poort) {
	return new Promise((klaar) => {
		const socket = createConnection({ host: '127.0.0.1', port: poort });
		const sluit = (antwoord) => {
			socket.destroy();
			klaar(antwoord);
		};
		socket.setTimeout(300);
		socket.once('connect', () => sluit(true));
		socket.once('timeout', () => sluit(false));
		socket.once('error', () => sluit(false));
	});
}

async function zoekPoort() {
	// 1. De poort die Paseo aan dit script of aan de dev-service gaf.
	const uitPaseo =
		process.env.PASEO_SERVICE_DEV_PORT ?? process.env.PASEO_PORT ?? process.env.PASEO_WORKTREE_PORT;
	if (uitPaseo) return Number(uitPaseo);

	// 2. Anders: de eerste poort uit het bereik van paseo.json waarop iets draait.
	for (let poort = 5173; poort <= 5199; poort++) {
		if (await luistert(poort)) return poort;
	}

	// 3. Niets gevonden: de standaardpoort van Vite. Start de dev-server er dan zelf bij.
	console.warn('[tunnel] geen draaiende dev-server gevonden; ik gok op 5173');
	return 5173;
}

/** Vervangt (of voegt toe) PUBLIC_BASE_URL in .env, en laat de rest van het bestand met rust. */
function schrijfBaseUrl(url) {
	if (!existsSync(ENV_BESTAND)) {
		console.error(`[tunnel] ${ENV_BESTAND} bestaat niet. Kopieer .env.example en vul hem in.`);
		return;
	}

	const inhoud = readFileSync(ENV_BESTAND, 'utf8');
	const einde = inhoud.includes('\r\n') ? '\r\n' : '\n';
	const regels = inhoud.split(/\r?\n/);
	const index = regels.findIndex((regel) => regel.trimStart().startsWith(`${SLEUTEL}=`));

	if (index === -1) {
		regels.push(`${SLEUTEL}=${url}`);
	} else {
		regels[index] = `${SLEUTEL}=${url}`;
	}

	writeFileSync(ENV_BESTAND, regels.join(einde));
	console.log(`[tunnel] ${SLEUTEL} in .env gezet op ${url}`);
	console.log('[tunnel] Vite herstart de dev-server nu vanzelf; gebeurt dat niet, herstart hem zelf.');
}

const poort = await zoekPoort();
console.log(`[tunnel] cloudflared naar http://localhost:${poort}`);

const cloudflared = spawn(
	'cloudflared',
	['tunnel', '--url', `http://localhost:${poort}`, '--no-autoupdate'],
	{ stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32' }
);

cloudflared.on('error', (fout) => {
	console.error(`[tunnel] cloudflared starten lukt niet: ${fout.message}`);
	console.error('[tunnel] Installeren met:  winget install --id Cloudflare.cloudflared');
	process.exitCode = 1;
});

let gevonden = false;
const url = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/;

function lees(tekst) {
	process.stdout.write(tekst);
	if (gevonden) return;
	const treffer = tekst.match(url);
	if (treffer) {
		gevonden = true;
		schrijfBaseUrl(treffer[0]);
	}
}

cloudflared.stdout.setEncoding('utf8');
cloudflared.stderr.setEncoding('utf8');
cloudflared.stdout.on('data', lees);
cloudflared.stderr.on('data', lees);

for (const signaal of ['SIGINT', 'SIGTERM']) {
	process.on(signaal, () => {
		cloudflared.kill();
		process.exit(0);
	});
}

cloudflared.on('exit', (code) => {
	console.log(`[tunnel] cloudflared gestopt (code ${code})`);
	process.exitCode = code ?? 0;
});
