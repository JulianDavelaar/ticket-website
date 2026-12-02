// Alle stockfoto's van de site: rechtenvrij (Unsplash- of Pexels-licentie),
// zonder logo's, posters, herkenbare artiesten of herkenbare locaties.
// De bestanden staan in static/images/<id>.webp (groot) en
// static/images/klein/<id>.webp (klein). Nieuwe foto toevoegen: zie README,
// "Stockfoto's".
//
//   id        sleutel; staat in de database bij events.afbeelding en tickets.afbeelding
//   categorie 'hero' | 'techno' | 'festival' | 'concert' | 'tickettype'
//   alt       beschrijving voor schermlezers
//   breedte, hoogte  van de grote versie (voorkomt verspringen tijdens laden)
//   fotograaf, bron  naamsvermelding en de pagina waar hij vandaan komt
//   licentie  'Unsplash' of 'Pexels'

/** @type {{ id: string, categorie: string, alt: string, breedte: number, hoogte: number, fotograaf: string, bron: string, licentie: string }[]} */
export const STOCKFOTOS = [
	// ── Sfeer (homepage, /aanvragen) ──
	{
		id: 'hero-vrienden',
		categorie: 'hero',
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
		alt: 'Iemand in het publiek maakt een hartje met de handen richting het podium',
		breedte: 1600,
		hoogte: 1066,
		fotograaf: 'Anthony DELANOIX',
		bron: 'https://unsplash.com/photos/person-performing-heart-hand-gesture-hzgs56Ze49s',
		licentie: 'Unsplash'
	},
	// ── Techno en dance ──
	{
		id: 'techno-groen',
		categorie: 'techno',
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
		alt: 'Silhouetten van dansende mensen in rood licht',
		breedte: 1600,
		hoogte: 1066,
		fotograaf: 'Pim Myten',
		bron: 'https://unsplash.com/photos/people-partying-inside-room-m41k1lTzjVM',
		licentie: 'Unsplash'
	},
	// ── Festival ──
	{
		id: 'festival-handen',
		categorie: 'festival',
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
		alt: 'Silhouetten van juichende mensen tegen een oranje avondlucht',
		breedte: 1600,
		hoogte: 1068,
		fotograaf: 'Luca Iaconelli',
		bron: 'https://unsplash.com/photos/silhouette-of-people-raising-their-hands-during-sunset-kvBOc0nxNlk',
		licentie: 'Unsplash'
	},
	// ── Concert ──
	{
		id: 'concert-paars',
		categorie: 'concert',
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
		alt: 'Een zee van handen in warm oranje podiumlicht',
		breedte: 1600,
		hoogte: 1066,
		fotograaf: 'Tijs van Leur',
		bron: 'https://unsplash.com/photos/people-raising-their-hands-on-concert-Qnlp3FCO2vc',
		licentie: 'Unsplash'
	},
	// ── Tickettypes ──
	{
		id: 'publiek',
		categorie: 'tickettype',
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
		alt: 'Een sfeervolle bar met lampjes, krukken en flessen op de planken',
		breedte: 1067,
		hoogte: 1600,
		fotograaf: 'Jazmin Wong',
		bron: 'https://unsplash.com/photos/bar-with-rows-of-liquor-bottles-and-stools-aHDZ3pzo3S0',
		licentie: 'Unsplash'
	}
];

export const CATEGORIEEN = {
	hero: 'Sfeer (homepage)',
	techno: 'Techno en dance',
	festival: 'Festival',
	concert: 'Concert',
	tickettype: 'Tickettype (publiek, podium, lounge)'
};

const perId = new Map(STOCKFOTOS.map((f) => [f.id, f]));

/** De foto met dit id, of null (onbekend of leeg). */
export function stockfoto(id) {
	return (id && perId.get(id)) || null;
}

export const fotoGroot = (foto) => `/images/${foto.id}.webp`;
export const fotoKlein = (foto) => `/images/klein/${foto.id}.webp`;
/** srcset voor <img>: de browser kiest zelf klein of groot. */
export const fotoSrcset = (foto) => `${fotoKlein(foto)} 480w, ${fotoGroot(foto)} ${foto.breedte}w`;
