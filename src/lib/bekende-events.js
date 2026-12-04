// Bekende Nederlandse festivals, evenementen en concertlocaties: alleen namen,
// voor de suggesties bij "Nieuw event" in de admin en het eventveld op /aanvragen.
// Zelf aanvullen? Voeg gewoon een regel toe; volgorde maakt niet uit (de lijst
// wordt op naam gesorteerd). Staat iets er niet in, dan kun je het altijd zelf typen.
//
//   naam   zoals hij in de suggesties staat
//   soort  'festival'  meerdaags of dance-/muziekfestival
//          'evenement' concertreeks of indoor-event (bv. Toppers in Concert)
//          'locatie'   zaal, stadion of terrein waar concerten zijn
//
// Let op: dit zijn alleen suggesties. Een naam hier betekent niet dat wij er
// tickets voor hebben; dat bepalen de events in de admin.

/** @type {{ naam: string, soort: 'festival' | 'evenement' | 'locatie' }[]} */
export const BEKENDE_EVENTS = [
	// ── Festivals ──
	{ naam: 'Amsterdam Open Air', soort: 'festival' },
	{ naam: 'Appelpop', soort: 'festival' },
	{ naam: 'Awakenings', soort: 'festival' },
	{ naam: 'Best Kept Secret', soort: 'festival' },
	{ naam: 'Bevrijdingsfestival', soort: 'festival' },
	{ naam: 'Concert at SEA', soort: 'festival' },
	{ naam: 'Dance Valley', soort: 'festival' },
	{ naam: 'Decibel Outdoor', soort: 'festival' },
	{ naam: 'Defqon.1', soort: 'festival' },
	{ naam: 'Dekmantel', soort: 'festival' },
	{ naam: 'DGTL', soort: 'festival' },
	{ naam: 'Down The Rabbit Hole', soort: 'festival' },
	{ naam: 'Huntenpop', soort: 'festival' },
	{ naam: 'Indian Summer', soort: 'festival' },
	{ naam: 'Intents Festival', soort: 'festival' },
	{ naam: 'Into The Woods', soort: 'festival' },
	{ naam: 'Kingsland Festival', soort: 'festival' },
	{ naam: 'Lente Kabinet', soort: 'festival' },
	{ naam: 'Loveland Festival', soort: 'festival' },
	{ naam: 'Lowlands', soort: 'festival' },
	{ naam: 'Milkshake Festival', soort: 'festival' },
	{ naam: 'Mysteryland', soort: 'festival' },
	{ naam: 'North Sea Jazz', soort: 'festival' },
	{ naam: 'Paaspop', soort: 'festival' },
	{ naam: 'Paradigm Festival', soort: 'festival' },
	{ naam: 'Parkpop', soort: 'festival' },
	{ naam: 'Pinkpop', soort: 'festival' },
	{ naam: 'Pleinvrees', soort: 'festival' },
	{ naam: 'Rebirth Festival', soort: 'festival' },
	{ naam: 'Retropop', soort: 'festival' },
	{ naam: 'Solar Weekend', soort: 'festival' },
	{ naam: 'Straf_Werk', soort: 'festival' },
	{ naam: 'Toffler', soort: 'festival' },
	{ naam: 'Verknipt', soort: 'festival' },
	{ naam: 'Vunzige Deuntjes', soort: 'festival' },
	{ naam: 'Welcome to the Future', soort: 'festival' },
	{ naam: 'Wildeburg', soort: 'festival' },
	{ naam: 'Zwarte Cross', soort: 'festival' },

	// ── Evenementen en concertreeksen ──
	{ naam: 'Amsterdam Dance Event (ADE)', soort: 'evenement' },
	{ naam: 'Dominator', soort: 'evenement' },
	{ naam: 'Holland Zingt Hazes', soort: 'evenement' },
	{ naam: 'Masters of Hardcore', soort: 'evenement' },
	{ naam: 'Qlimax', soort: 'evenement' },
	{ naam: 'Snollebollekes Live in Concert', soort: 'evenement' },
	{ naam: 'Thunderdome', soort: 'evenement' },
	{ naam: 'Toppers in Concert', soort: 'evenement' },

	// ── Concertlocaties ──
	{ naam: '013 Poppodium', soort: 'locatie' },
	{ naam: 'AFAS Live', soort: 'locatie' },
	{ naam: 'Brabanthallen', soort: 'locatie' },
	{ naam: 'De Oosterpoort', soort: 'locatie' },
	{ naam: 'Doornroosje', soort: 'locatie' },
	{ naam: 'Effenaar', soort: 'locatie' },
	{ naam: 'Feyenoord Stadion De Kuip', soort: 'locatie' },
	{ naam: 'Gashouder', soort: 'locatie' },
	{ naam: 'GelreDome', soort: 'locatie' },
	{ naam: 'Goffertpark', soort: 'locatie' },
	{ naam: 'Hedon', soort: 'locatie' },
	{ naam: 'Jaarbeurs Utrecht', soort: 'locatie' },
	{ naam: 'Johan Cruijff ArenA', soort: 'locatie' },
	{ naam: 'Klokgebouw', soort: 'locatie' },
	{ naam: 'Koninklijk Theater Carré', soort: 'locatie' },
	{ naam: 'Maassilo', soort: 'locatie' },
	{ naam: 'Malieveld', soort: 'locatie' },
	{ naam: 'MartiniPlaza', soort: 'locatie' },
	{ naam: 'Melkweg', soort: 'locatie' },
	{ naam: 'NDSM-werf', soort: 'locatie' },
	{ naam: 'Olympisch Stadion Amsterdam', soort: 'locatie' },
	{ naam: 'Paradiso', soort: 'locatie' },
	{ naam: 'Patronaat', soort: 'locatie' },
	{ naam: 'Poppodium Boerderij', soort: 'locatie' },
	{ naam: 'Rotterdam Ahoy', soort: 'locatie' },
	{ naam: 'TivoliVredenburg', soort: 'locatie' },
	{ naam: 'Ziggo Dome', soort: 'locatie' }
];

/** Alleen de namen, gesorteerd (voor suggestielijsten). */
export const BEKENDE_NAMEN = [...new Set(BEKENDE_EVENTS.map((e) => e.naam))].sort((a, b) =>
	a.localeCompare(b, 'nl')
);
