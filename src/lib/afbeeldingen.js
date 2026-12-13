// ALLE AFBEELDINGEN VAN DE SITE: op één plek.
//
// Een afbeelding vervangen? Zet het nieuwe bestand in static/images/ en pas hier de
// bestandsnaam (en de alt-tekst) aan. Zie README, "Afbeeldingen vervangen".
//
// Per afbeelding:
//   bestand   bestandsnaam in static/images/ (WebP of JPG, liefst onder 200 KB)
//   klein     (optioneel) kleinere versie voor telefoons en kaarten, ca. 480 px breed;
//             zonder 'klein' gebruikt de site gewoon het grote bestand
//   alt       wat er op de foto te zien is (voor schermlezers)
//   breedte, hoogte  (optioneel) afmetingen in pixels van het grote bestand
//
// Logo, favicon, deelplaatje en mail-logo staan hier niet: die maakt
// scripts/maak-afbeeldingen.mjs uit static/logo.svg.
//
// Alleen rechtenvrije foto's (Unsplash- of Pexels-licentie). Geen festivallogo's,
// posters, foto's van de organisator, herkenbare locaties met branding of
// herkenbare artiesten.

/** @typedef {{ bestand: string, klein?: string, alt: string, breedte?: number, hoogte?: number }} Afbeelding */

// ── 1. Vaste plekken ──────────────────────────────────────────────────────

export const PLEKKEN = {
	// Homepage, bovenaan (hero): de grote foto. Desktop rechts naast de kop, mobiel eronder.
	// Wordt bijgesneden tot 4:3 (liggend). Advies: 1600×1200 px.
	heroGroot: {
		bestand: 'festival-confetti.webp',
		klein: 'klein/festival-confetti.webp',
		alt: 'Een regen van confetti boven juichend publiek voor een verlicht podium in het donker',
		breedte: 1600,
		hoogte: 1068
	},

	// Homepage, hero: de kleine foto die linksonder over de grote heen valt. Alleen op desktop.
	// Wordt bijgesneden tot 16:10. Advies: 1200×750 px.
	heroKlein: {
		bestand: 'festival-vuurwerk.webp',
		klein: 'klein/festival-vuurwerk.webp',
		alt: 'Vuurwerk boven een overkapt podium, met juichend publiek ervoor',
		breedte: 1600,
		hoogte: 1067
	},

	// /aanvragen: de brede foto boven het formulier.
	// Wordt bijgesneden tot 16:7 (breed en laag). Advies: 1600×700 px.
	aanvragen: {
		bestand: 'hero-hartje.webp',
		klein: 'klein/hero-hartje.webp',
		alt: 'Iemand in het publiek maakt een hartje met de handen richting het podium',
		breedte: 1600,
		hoogte: 1066
	},

	// /tickets-verkopen: de brede foto boven het formulier (net als /aanvragen).
	// Wordt bijgesneden tot 16:7 (breed en laag). Advies: 1600×700 px.
	verkopen: {
		bestand: 'festival-handen.webp',
		klein: 'klein/festival-handen.webp',
		alt: 'Festivalgangers steken hun handen in de lucht bij zonsondergang',
		breedte: 1600,
		hoogte: 1066
	},

	// Reserve voor een event zonder eigen foto (homepage, /tickets, eventpagina).
	// null = een kleurverloop met de eventnaam (standaard).
	// Of bv. { bestand: 'mijn-foto.webp', alt: '' } (alt leeg: de naam staat er al naast).
	// Wordt bijgesneden tot 16:9 op de kaarten en tot een brede strook op de eventpagina.
	eventZonderFoto: null,

	// Reserve voor een tickettype zonder eigen foto (eventpagina, naast de prijs).
	// null = de foto van het event (of, als die er ook niet is, eventZonderFoto).
	// Klein vlak, wordt bijgesneden. Advies: 600×600 px.
	tickettypeZonderFoto: null
};

// ── 2. Fotobibliotheek: hieruit kies je in de admin ───────────────────────
// Eventfoto's (Event bewerken) en tickettype-foto's (Foto per soort).
// Het id staat in de database (events.afbeelding, tickets.afbeelding): verander een
// id dus niet zolang een event hem gebruikt. Bestand en alt mag je wel aanpassen.
//   categorie   groep in de fotokiezer
//   fotograaf, bron, licentie   naamsvermelding (ook in de README)

/** @type {(Afbeelding & { id: string, categorie: string, fotograaf: string, bron: string, licentie: string })[]} */
export const FOTOBIBLIOTHEEK = [
	// ── Sfeer (homepage, /aanvragen); ook te kiezen als eventfoto ──
	{
		id: 'hero-vrienden',
		categorie: 'hero',
		bestand: 'hero-vrienden.webp',
		klein: 'klein/hero-vrienden.webp',
		alt: 'Een groep vrienden zit arm in arm op een muurtje en kijkt uit over het water',
		breedte: 1600,
		hoogte: 900,
		fotograaf: 'Duy Pham',
		bron: 'https://unsplash.com/photos/people-holding-shoulders-sitting-on-wall-Cecb0_8Hx-o',
		licentie: 'Unsplash'
	},
	{
		id: 'hero-dansen',
		categorie: 'hero',
		bestand: 'hero-dansen.webp',
		klein: 'klein/hero-dansen.webp',
		alt: 'Mensen dansen in het stof op een festivalterrein, met de zon erachter',
		breedte: 1600,
		hoogte: 1066,
		fotograaf: 'Philipp',
		bron: 'https://unsplash.com/photos/people-dancing-during-sunset-KPkIpGg-GFE',
		licentie: 'Unsplash'
	},
	{
		id: 'hero-hartje',
		categorie: 'hero',
		bestand: 'hero-hartje.webp',
		klein: 'klein/hero-hartje.webp',
		alt: 'Iemand in het publiek maakt een hartje met de handen richting het podium',
		breedte: 1600,
		hoogte: 1066,
		fotograaf: 'Anthony DELANOIX',
		bron: 'https://unsplash.com/photos/person-performing-heart-hand-gesture-hzgs56Ze49s',
		licentie: 'Unsplash'
	},
	// ── Techno en dance: eventfoto ──
	{
		id: 'techno-groen',
		categorie: 'techno',
		bestand: 'techno-groen.webp',
		klein: 'klein/techno-groen.webp',
		alt: 'Dansend publiek onder groene laserstralen',
		breedte: 1600,
		hoogte: 1066,
		fotograaf: 'A J.',
		bron: 'https://unsplash.com/photos/people-dancing-inside-room-with-green-lights-A_0C42zmz1Q',
		licentie: 'Unsplash'
	},
	{
		id: 'techno-laser',
		categorie: 'techno',
		bestand: 'techno-laser.webp',
		klein: 'klein/techno-laser.webp',
		alt: 'Een club met rijen blauwe lichtstrepen aan het plafond en roze licht',
		breedte: 1600,
		hoogte: 1066,
		fotograaf: 'Aleksandr Popov',
		bron: 'https://unsplash.com/photos/a-group-of-people-standing-around-in-a-room-9vDdkxSCAD4',
		licentie: 'Unsplash'
	},
	{
		id: 'techno-rood',
		categorie: 'techno',
		bestand: 'techno-rood.webp',
		klein: 'klein/techno-rood.webp',
		alt: 'Silhouetten van dansende mensen in rood licht',
		breedte: 1600,
		hoogte: 1066,
		fotograaf: 'Pim Myten',
		bron: 'https://unsplash.com/photos/people-partying-inside-room-m41k1lTzjVM',
		licentie: 'Unsplash'
	},
	{
		id: 'techno-installatie',
		categorie: 'techno',
		bestand: 'techno-installatie.webp',
		klein: 'klein/techno-installatie.webp',
		alt: 'Publiek in een donkere zaal onder een rood oplichtende lichtinstallatie',
		breedte: 1600,
		hoogte: 1067,
		fotograaf: 'Aleksandr Popov',
		bron: 'https://unsplash.com/photos/people-inside-dark-room-with-red-light-endMHm-S3d8',
		licentie: 'Unsplash'
	},
	{
		id: 'techno-paars',
		categorie: 'techno',
		bestand: 'techno-paars.webp',
		klein: 'klein/techno-paars.webp',
		alt: 'Paarse lichtbundels boven het podium, met publiek op de voorgrond',
		breedte: 1600,
		hoogte: 1067,
		fotograaf: 'Hanny Naibaho',
		bron: 'https://unsplash.com/photos/purple-and-red-led-lights-XH2JH5U3fe0',
		licentie: 'Unsplash'
	},
	// ── Festival: eventfoto ──
	{
		id: 'festival-handen',
		categorie: 'festival',
		bestand: 'festival-handen.webp',
		klein: 'klein/festival-handen.webp',
		alt: 'Festivalgangers steken hun handen in de lucht bij zonsondergang',
		breedte: 1600,
		hoogte: 1066,
		fotograaf: 'Daniela Becerra',
		bron: 'https://unsplash.com/photos/a-group-of-people-raising-their-hands-in-the-air-SvwmxHVO9ko',
		licentie: 'Unsplash'
	},
	{
		id: 'festival-zonsondergang',
		categorie: 'festival',
		bestand: 'festival-zonsondergang.webp',
		klein: 'klein/festival-zonsondergang.webp',
		alt: 'Silhouetten van juichende mensen tegen een oranje avondlucht',
		breedte: 1600,
		hoogte: 1068,
		fotograaf: 'Luca Iaconelli',
		bron: 'https://unsplash.com/photos/silhouette-of-people-raising-their-hands-during-sunset-kvBOc0nxNlk',
		licentie: 'Unsplash'
	},
	{
		id: 'festival-kleuren',
		categorie: 'festival',
		bestand: 'festival-kleuren.webp',
		klein: 'klein/festival-kleuren.webp',
		alt: 'Juichend publiek voor een groot podium, met wolken roze, gele en blauwe kleurpoeder in de lucht',
		breedte: 1600,
		hoogte: 988,
		fotograaf: '', // TODO: Unsplash-link en fotograaf invullen
		bron: '',
		licentie: 'Unsplash'
	},
	{
		id: 'festival-confetti',
		categorie: 'festival',
		bestand: 'festival-confetti.webp',
		klein: 'klein/festival-confetti.webp',
		alt: 'Een regen van confetti boven juichend publiek voor een verlicht podium in het donker',
		breedte: 1600,
		hoogte: 1068,
		fotograaf: '', // TODO: Unsplash-link en fotograaf invullen
		bron: '',
		licentie: 'Unsplash'
	},
	{
		id: 'festival-vuurwerk',
		categorie: 'festival',
		bestand: 'festival-vuurwerk.webp',
		klein: 'klein/festival-vuurwerk.webp',
		alt: 'Vuurwerk boven een overkapt podium, met juichend publiek ervoor',
		breedte: 1600,
		hoogte: 1067,
		fotograaf: '', // TODO: Unsplash-link en fotograaf invullen
		bron: '',
		licentie: 'Unsplash'
	},
	{
		id: 'festival-podium',
		categorie: 'festival',
		bestand: 'festival-podium.webp',
		klein: 'klein/festival-podium.webp',
		alt: 'Een zee van handen voor een podium vol licht en rook, in het donker',
		breedte: 1600,
		hoogte: 1067,
		fotograaf: '', // TODO: Unsplash-link en fotograaf invullen
		bron: '',
		licentie: 'Unsplash'
	},
	// ── Concert: eventfoto ──
	{
		id: 'concert-paars',
		categorie: 'concert',
		bestand: 'concert-paars.webp',
		klein: 'klein/concert-paars.webp',
		alt: 'Publiek met de handen omhoog voor een podium vol paars licht',
		breedte: 1600,
		hoogte: 1200,
		fotograaf: 'ActionVance',
		bron: 'https://unsplash.com/photos/crowd-facing-lighted-stage-eXVd7gDPO9A',
		licentie: 'Unsplash'
	},
	{
		id: 'concert-oranje',
		categorie: 'concert',
		bestand: 'concert-oranje.webp',
		klein: 'klein/concert-oranje.webp',
		alt: 'Een zee van handen in warm oranje podiumlicht',
		breedte: 1600,
		hoogte: 1066,
		fotograaf: 'Tijs van Leur',
		bron: 'https://unsplash.com/photos/people-raising-their-hands-on-concert-Qnlp3FCO2vc',
		licentie: 'Unsplash'
	},
	// ── Tickettype-foto's: kies je per soort in de admin ("Foto per soort") ──
	{
		id: 'publiek',
		categorie: 'tickettype',
		bestand: 'publiek.webp',
		klein: 'klein/publiek.webp',
		alt: 'Een volle zaal publiek, van achteren gezien',
		breedte: 1067,
		hoogte: 1600,
		fotograaf: 'ANGIE BAONGOC',
		bron: 'https://unsplash.com/photos/crowd-of-people-watching-a-concert-performance-1QDJuie_azU',
		licentie: 'Unsplash'
	},
	{
		id: 'podium',
		categorie: 'tickettype',
		bestand: 'podium.webp',
		klein: 'klein/podium.webp',
		alt: 'Een leeg podium met paarse spots en lichtbalken',
		breedte: 1600,
		hoogte: 1200,
		fotograaf: 'Elijah Ekdahl',
		bron: 'https://unsplash.com/photos/empty-stage-with-lights-8XxF2kYHIgo',
		licentie: 'Unsplash'
	},
	{
		id: 'lounge',
		categorie: 'tickettype',
		bestand: 'lounge.webp',
		klein: 'klein/lounge.webp',
		alt: 'Een sfeervolle bar met lampjes, krukken en flessen op de planken',
		breedte: 1067,
		hoogte: 1600,
		fotograaf: 'Jazmin Wong',
		bron: 'https://unsplash.com/photos/bar-with-rows-of-liquor-bottles-and-stools-aHDZ3pzo3S0',
		licentie: 'Unsplash'
	},
];

export const CATEGORIEEN = {
	hero: 'Sfeer',
	techno: 'Techno en dance',
	festival: 'Festival',
	concert: 'Concert',
	tickettype: 'Tickettype (publiek, podium, lounge)'
};

// ── Hulpjes ───────────────────────────────────────────────────────────────

const perId = new Map(FOTOBIBLIOTHEEK.map((f) => [f.id, f]));

// Zelf geplakte/geüploade foto's (admin): waarde 'upload-<uuid>'. De bestanden staan in
// Supabase Storage; /fotos/<uuid>.webp stuurt de browser daarheen (src/routes/fotos/).
export const UPLOAD_PATROON = /^upload-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;

/** @returns {Afbeelding | null} */
function uploadFoto(id) {
	const uuid = UPLOAD_PATROON.exec(id ?? '')?.[1];
	if (!uuid) return null;
	return { bestand: `/fotos/${uuid}.webp`, klein: `/fotos/${uuid}-klein.webp`, alt: '' };
}

/** De foto uit de bibliotheek met dit id, een geüploade foto ('upload-…'), of null. */
export function bibliotheekFoto(id) {
	return (id && (perId.get(id) ?? uploadFoto(id))) || null;
}

// Bibliotheekfoto's staan in static/images/; geüploade foto's hebben al een volledig pad.
const pad = (bestand) => (bestand.startsWith('/') ? bestand : `/images/${bestand}`);

/**
 * src, srcset, width en height voor een <img>.
 * @param {Afbeelding} afbeelding
 */
export function imgBron(afbeelding) {
	const groot = pad(afbeelding.bestand);
	return {
		src: groot,
		// Met een kleine versie kiest de browser zelf; zonder: altijd het grote bestand.
		srcset: afbeelding.klein ? `${pad(afbeelding.klein)} 480w, ${groot} ${afbeelding.breedte ?? 1600}w` : undefined,
		width: afbeelding.breedte,
		height: afbeelding.hoogte
	};
}

/** Kleine versie (of anders het grote bestand), bv. voor de voorbeeldjes in de admin. */
export function kleinPad(afbeelding) {
	return pad(afbeelding.klein ?? afbeelding.bestand);
}
