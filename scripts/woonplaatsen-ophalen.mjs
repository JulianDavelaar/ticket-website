// Haalt de officiële lijst van alle woonplaatsen in Nederland op bij het CBS
// (tabel 86312NED "Woonplaatsen in Nederland 2026", bron: BAG) en schrijft die
// naar src/lib/data/woonplaatsen.json.
//
// Draaien vanuit de hoofdmap van het project:   node scripts/woonplaatsen-ophalen.mjs
// Volgend jaar bijwerken? Zet TABEL op de nieuwe tabel (zoek "Woonplaatsen in Nederland 2027" op opendata.cbs.nl).

import { writeFile, mkdir } from 'node:fs/promises';

const TABEL = '86312NED';
const BASE = `https://opendata.cbs.nl/ODataApi/odata/${TABEL}/`;
const UIT = 'src/lib/data/woonplaatsen.json';

// Officiële naam -> naam die mensen gebruiken (wordt getoond), plus extra zoektermen
const WEERGAVE = { "'s-Gravenhage": 'Den Haag' };
const ALIASSEN = {
  "'s-Gravenhage": ["'s-Gravenhage", 'Scheveningen'],
  "'s-Hertogenbosch": ['Den Bosch'],
  'Velsen-Zuid': ['Spaarnwoude'],
};

async function haal(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`CBS gaf ${r.status} op ${url}`);
  return r.json();
}

const dim = await haal(BASE + 'Woonplaatsen?$format=json');
const naamPerCode = Object.fromEntries(dim.value.map((d) => [d.Key.trim(), d.Title.trim()]));

let rijen = [];
let url = BASE + 'TypedDataSet?$format=json&$select=Woonplaatsen,Naam_2,Naam_4';
while (url) {
  const j = await haal(url);
  rijen.push(...j.value);
  url = j['odata.nextLink'];
}

const lijst = rijen.map((r) => {
  const officieel = naamPerCode[r.Woonplaatsen.trim()];
  return {
    naam: WEERGAVE[officieel] ?? officieel,
    officieel,
    gemeente: r.Naam_2.trim(),
    provincie: r.Naam_4.trim(),
    aliassen: ALIASSEN[officieel] ?? [],
  };
});

// Komt een naam vaker voor (bv. "Alteveer" in 3 gemeenten)? Dan gemeente erbij in het label.
const telling = {};
for (const p of lijst) telling[p.naam] = (telling[p.naam] ?? 0) + 1;
for (const p of lijst) p.label = telling[p.naam] > 1 ? `${p.naam} (${p.gemeente})` : p.naam;

lijst.sort((a, b) => a.label.localeCompare(b.label, 'nl'));

await mkdir('src/lib/data', { recursive: true });
await writeFile(UIT, JSON.stringify(lijst, null, 0));
console.log(`${lijst.length} woonplaatsen geschreven naar ${UIT}`);
