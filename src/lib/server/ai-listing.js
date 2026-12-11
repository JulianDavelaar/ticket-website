// "Nieuw event met AI": Claude maakt een complete listing uit een naam, een foto
// en een prijs. Claude zoekt zelf op internet de datum, plaats, zaal en officiële
// site op, schrijft een beschrijving en SEO-teksten, en kijkt naar de foto (staat
// er bv. een poster met datum op, dan gebruikt hij die).
//
// Het resultaat is een CONCEPT: de admin toont het in het gewone eventformulier,
// zodat je alles kunt nakijken voordat het online gaat. Hier wordt niets opgeslagen.
//
// Nodig: ANTHROPIC_API_KEY (zie .env.example). Kosten: een paar cent per event.
import Anthropic from '@anthropic-ai/sdk';
import { ANTHROPIC_API_KEY } from '$app/env/private';
import { supabase } from './supabase.js';
import { BUCKET } from './fotos.js';
import { UPLOAD_PATROON } from '#lib/afbeeldingen.js';
import { geldigePlaats } from '#lib/locatie.js';
import { BEDRIJFSGEGEVENS } from '#lib/bedrijfsgegevens.js';
import { STANDAARD_SOORTEN } from '#lib/ticketgroepen.js';
import { eventsMetTekst, vergelijkbareEvents, dubbeleTeksten } from './unieke-teksten.js';

const MODEL = 'claude-opus-5-5';

export const AI_BESCHIKBAAR = Boolean(ANTHROPIC_API_KEY);

const client = AI_BESCHIKBAAR ? new Anthropic({ apiKey: ANTHROPIC_API_KEY, timeout: 240_000, maxRetries: 1 }) : null;

// Het hulpmiddel waarmee Claude de listing "inlevert". strict: de velden komen
// altijd precies in deze vorm terug.
const LISTING_TOOL = {
	name: 'listing_inleveren',
	description:
		'Lever de complete listing in als je klaar bent met opzoeken. Roep dit precies één keer aan, als laatste stap.',
	strict: true,
	input_schema: {
		type: 'object',
		additionalProperties: false,
		required: [
			'naam',
			'datum',
			'plaats',
			'locatie',
			'website',
			'zittend',
			'beschrijving',
			'seo_titel',
			'seo_beschrijving',
			'ticket_dag',
			'ticket_soort',
			'zekerheid',
			'opmerkingen'
		],
		properties: {
			naam: {
				type: 'string',
				description: 'Officiële, nette naam van het event, met jaartal als dat gebruikelijk is (bv. "Lowlands 2027").'
			},
			datum: {
				type: 'string',
				description:
					'Datum en begintijd in Nederlandse tijd, precies als "JJJJ-MM-DDTUU:MM" (bv. "2027-08-20T12:00"). Meerdaags: de eerste dag. Tijd onbekend: deuren-open-tijd of een gebruikelijke tijd. Helemaal onbekend: lege string.'
			},
			plaats: {
				type: 'string',
				description: 'Woonplaats in Nederland zoals het CBS hem schrijft (bv. "Amsterdam", "Biddinghuizen", "\'s-Hertogenbosch"). Onbekend of buitenland: lege string.'
			},
			locatie: { type: 'string', description: 'Naam van de zaal, het stadion of het terrein (bv. "Ziggo Dome"). Onbekend: lege string.' },
			website: { type: 'string', description: 'Officiële website van het event (https://…). Geen ticketshops of doorverkoopsites. Onbekend: lege string.' },
			zittend: { type: 'boolean', description: 'true als het een event met genummerde zitplaatsen is (theater, concertzaal met stoelen).' },
			beschrijving: {
				type: 'string',
				description:
					'Unieke beschrijving in het Nederlands, 3 tot 4 korte alinea\'s gescheiden door een lege regel, samen 150 tot 250 woorden. Eventnaam in de eerste zin. Volledig eigen tekst: niets overnemen van andere sites en niet lijken op de bestaande listings die je krijgt.'
			},
			seo_titel: {
				type: 'string',
				description:
					'Paginatitel voor Google, 40 tot 60 tekens, begint met de eventnaam, met "tickets" en het jaar of de plaats, bv. "Lowlands 2027 tickets kopen | Biddinghuizen". Anders dan de titels van de bestaande listings (zet er bv. de dag of ticketsoort in).'
			},
			seo_beschrijving: {
				type: 'string',
				description:
					'Meta-omschrijving voor Google, 120 tot 155 tekens: eventnaam, "tickets", wanneer en waar, en een reden om te klikken (bv. veilig betalen met iDEAL, tickets per mail). Een volledige zin, uniek, niet dezelfde opbouw als de bestaande listings.'
			},
			ticket_dag: {
				type: 'string',
				description: 'Dag van het ticket als de beheerder dat noemde (bv. "Zaterdag"), anders lege string.'
			},
			ticket_soort: {
				type: 'string',
				description: `Soort ticket, bv. ${STANDAARD_SOORTEN.map((s) => `"${s}"`).join(', ')}. Niets genoemd: "Regular".`
			},
			zekerheid: {
				type: 'string',
				enum: ['hoog', 'middel', 'laag'],
				description: 'Hoe zeker je bent dat datum, plaats en zaal kloppen.'
			},
			opmerkingen: {
				type: 'string',
				description: 'Korte notitie in het Nederlands voor de beheerder: wat je niet zeker weet of wat hij moet controleren. Niets: lege string.'
			}
		}
	}
};

const SYSTEEM = `Je maakt event-listings voor ${BEDRIJFSGEGEVENS.handelsnaam}, een Nederlandse site waar mensen tickets kopen voor uitverkochte events (festivals, concerten, theater, sport).

De beheerder geeft je alleen een eventnaam, soms een foto en een prijs. Jij:
1. Zoekt op internet op wat het event is: de officiële naam, de eerstvolgende editie (datum en begintijd), de plaats, de zaal of het terrein, en de officiële website. Gebruik de officiële site van de organisator als bron waar dat kan. Staat er een poster op de foto, gebruik dan ook wat daarop staat.
2. Schrijft een eigen beschrijving in het Nederlands: enthousiast maar eerlijk, in de je-vorm, zonder overdreven beloftes. Zeg niets over prijzen, beschikbaarheid of "laatste tickets". Geen emoji.
3. Maakt een SEO-titel en meta-omschrijving waarop mensen in Google zoeken (eventnaam + "tickets" + plaats of jaar).
4. Levert alles in met het hulpmiddel listing_inleveren.

Uniek schrijven (belangrijk):
- Elke listing op de site moet een eigen tekst hebben. Google ziet (bijna) dezelfde teksten als dubbele inhoud en laat dan maar één pagina zien.
- Je krijgt de teksten van bestaande listings die op dit event lijken (andere dag, ander jaar, ander event in dezelfde plaats). Kies een andere invalshoek, een andere openingszin en een andere opbouw. Hergebruik geen zinnen of vaste formuleringen daaruit.
- Gebruik wat dit event uniek maakt: het genre, de artiesten of het programma, de sfeer, de geschiedenis van het event, de zaal of het terrein, de plaats, bereikbaarheid. Zoek die details op; algemene zinnen die bij elk event passen zijn niet goed.
- Geen standaardzinnen zoals "Ben jij er klaar voor?", "Mis het niet!", "Dit wil je niet missen", "een onvergetelijke ervaring" of "Zet de datum alvast in je agenda".
- Neem nooit tekst over van de organisator, ticketshops of andere doorverkoopsites, ook niet in andere woorden zin voor zin.

SEO:
- Zet de eventnaam in de eerste zin van de beschrijving en verwerk het jaar, de plaats, de zaal en een zoekterm als "tickets kopen" of "tickets voor [event]" op een natuurlijke manier, zonder op te sommen of steeds te herhalen.
- Schrijf voor mensen: korte alinea's, concrete informatie (wat, wie, wanneer, waar), en eindig met een zin over tickets bij ${BEDRIJFSGEGEVENS.handelsnaam} (zonder beloftes over beschikbaarheid).
- SEO-titel en meta-omschrijving moeten verschillen van die van de bestaande listings. Heeft hetzelfde event al een listing, zet dan de dag, het weekend of de ticketsoort erin. Weet je iets niet zeker, vul dan je beste schatting in en zet in "opmerkingen" wat de beheerder moet nakijken. Vind je het event helemaal niet, laat datum, plaats en zaal dan leeg en leg dat uit in "opmerkingen".

Zoek gericht en niet langer dan nodig: meestal zijn een paar zoekopdrachten genoeg.`;

/** Een geüploade foto (upload-<uuid>) als base64, zodat Claude hem kan bekijken. */
async function fotoVoorClaude(afbeelding) {
	const uuid = UPLOAD_PATROON.exec(afbeelding ?? '')?.[1];
	if (!uuid) return null; // stockfoto of geen foto: niets te zien voor Claude
	const { data, error } = await supabase.storage.from(BUCKET).download(uuid);
	if (error || !data) return null;
	const type = data.type;
	if (!['image/webp', 'image/jpeg', 'image/png'].includes(type)) return null;
	const bytes = Buffer.from(await data.arrayBuffer());
	return { type: 'image', source: { type: 'base64', media_type: type, data: bytes.toString('base64') } };
}

function vandaag() {
	return new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', dateStyle: 'full' }).format(new Date());
}

/**
 * Laat Claude een listing maken.
 * @param {{ naam: string, afbeelding: string, prijs: string, extra: string }} invoer
 * @returns {Promise<{ listing: Record<string, any> } | { melding: string }>}
 */
export async function maakListing({ naam, afbeelding, prijs, extra }) {
	if (!client) return { melding: 'De AI staat nog niet aan: zet ANTHROPIC_API_KEY in Vercel (zie de uitleg in de pull request).' };

	const [foto, alleEvents] = await Promise.all([fotoVoorClaude(afbeelding), eventsMetTekst().catch(() => [])]);
	const lijkendOp = vergelijkbareEvents({ naam }, alleEvents);
	const tekst = [
		`Vandaag is het ${vandaag()}.`,
		`Eventnaam (zoals de beheerder hem typte): ${naam}`,
		`Verkoopprijs per ticket: € ${prijs}`,
		extra ? `Extra info van de beheerder: ${extra}` : null,
		foto ? 'Hierboven staat de foto die bij het event hoort.' : 'Er is geen eigen foto meegegeven.',
		bestaandeListings(lijkendOp),
		'Zoek het event op en lever de listing in.'
	]
		.filter(Boolean)
		.join('\n');

	/** @type {any[]} */
	const berichten = [{ role: 'user', content: [...(foto ? [foto] : []), { type: 'text', text: tekst }] }];
	const tools = [
		{ type: 'web_search_20260318', name: 'web_search', max_uses: 6, user_location: { type: 'approximate', country: 'NL', timezone: 'Europe/Amsterdam' } },
		{ type: 'web_fetch_20260318', name: 'web_fetch', max_uses: 4 },
		LISTING_TOOL
	];

	let container;
	let herkansingen = 0;
	try {
		// Web search draait bij Anthropic in een lus; die kan "pauzeren" (pause_turn).
		// Dan sturen we het antwoord ongewijzigd terug en gaat Claude verder.
		for (let ronde = 0; ronde < 8; ronde++) {
			const antwoord = await client.beta.messages.create({
				model: MODEL,
				max_tokens: 16000,
				betas: ['server-side-fallback-2026-07-01'],
				// Weigert het model om een veiligheidsreden, dan probeert de API het zelf met een ander model.
				fallbacks: 'default',
				output_config: { effort: 'medium' },
				system: SYSTEEM,
				tools,
				messages: berichten,
				...(container ? { container } : {})
			});
			if (antwoord.container?.id) container = antwoord.container.id;

			const ingeleverd = antwoord.content.find((blok) => blok.type === 'tool_use' && blok.name === LISTING_TOOL.name);
			if (ingeleverd) {
				const listing = netjes(ingeleverd.input);
				const dubbel = dubbeleTeksten(listing, alleEvents);
				const problemen = Object.values(dubbel);
				if (problemen.length === 0) return { listing };
				if (herkansingen < 2) {
					// Te veel als een bestaande listing: laten herschrijven.
					herkansingen++;
					berichten.push({ role: 'assistant', content: antwoord.content });
					berichten.push({
						role: 'user',
						content: [
							{
								type: 'tool_result',
								tool_use_id: ingeleverd.id,
								is_error: true,
								content: `Niet uniek genoeg, herschrijf en lever opnieuw in:\n- ${problemen.join('\n- ')}\nHoud de feiten (datum, plaats, zaal, website) gelijk; schrijf alleen de teksten opnieuw, met een andere opening en opbouw.`
							}
						]
					});
					continue;
				}
				// Na twee herkansingen nog steeds dubbel: inleveren met een waarschuwing.
				listing.opmerkingen = [listing.opmerkingen, `Let op, nog niet uniek: ${problemen.join(' ')}`].filter(Boolean).join(' ').slice(0, 900);
				return { listing };
			}

			if (antwoord.stop_reason === 'refusal') {
				return { melding: 'De AI wilde dit event niet verwerken. Probeer een andere omschrijving.' };
			}
			berichten.push({ role: 'assistant', content: antwoord.content });
			if (antwoord.stop_reason !== 'pause_turn') {
				// Klaar met praten maar niets ingeleverd: één keer vriendelijk vragen.
				berichten.push({ role: 'user', content: 'Lever de listing nu in met listing_inleveren.' });
			}
		}
		return { melding: 'De AI kwam niet tot een listing. Probeer het opnieuw.' };
	} catch (fout) {
		console.error('[ai-listing] mislukt:', fout);
		if (fout instanceof Anthropic.AuthenticationError) return { melding: 'De API-key van Anthropic klopt niet. Controleer ANTHROPIC_API_KEY in Vercel.' };
		if (fout instanceof Anthropic.RateLimitError) return { melding: 'De AI is even te druk. Probeer het over een minuut opnieuw.' };
		if (fout instanceof Anthropic.BadRequestError && /credit|balance/i.test(fout.message)) {
			return { melding: 'Het tegoed bij Anthropic is op. Waardeer het op via console.anthropic.com.' };
		}
		return { melding: 'De AI is niet bereikbaar. Probeer het opnieuw.' };
	}
}

/** De teksten van vergelijkbare listings, zodat Claude iets anders schrijft. */
function bestaandeListings(events) {
	if (events.length === 0) return null;
	const blokken = events.map((e) =>
		[
			`### ${e.naam}${e.plaats ? ` (${e.plaats})` : ''}`,
			e.seo_titel ? `SEO-titel: ${e.seo_titel}` : null,
			e.seo_beschrijving ? `Meta-omschrijving: ${e.seo_beschrijving}` : null,
			e.beschrijving ? `Beschrijving: ${String(e.beschrijving).slice(0, 1200)}` : null
		]
			.filter(Boolean)
			.join('\n')
	);
	return `\nDeze listings staan al op de site en lijken op dit event. Jouw teksten moeten hier duidelijk van verschillen (andere opening, andere opbouw, andere zinnen, andere SEO-titel):\n\n${blokken.join('\n\n')}\n`;
}

const DATUM_PATROON = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const kort = (tekst, max) => String(tekst ?? '').trim().slice(0, max);

/** Wat Claude inlevert netjes maken, zodat het in het eventformulier past. */
function netjes(invoer) {
	const datum = String(invoer.datum ?? '').trim();
	const plaats = String(invoer.plaats ?? '').trim();
	let website = String(invoer.website ?? '').trim();
	if (website && !/^https:\/\//i.test(website)) website = '';
	return {
		naam: kort(invoer.naam, 150),
		datum: DATUM_PATROON.test(datum) ? datum : '',
		// Alleen als hij in de CBS-lijst staat; anders laten staan zodat het formulier een melding geeft
		plaats: geldigePlaats(plaats) ?? plaats,
		locatie: kort(invoer.locatie, 150),
		website: kort(website, 500),
		zittend: invoer.zittend === true,
		beschrijving: kort(invoer.beschrijving, 2000),
		seoTitel: kort(invoer.seo_titel, 70),
		seoBeschrijving: kort(invoer.seo_beschrijving, 160),
		ticketDag: kort(invoer.ticket_dag, 40),
		ticketSoort: kort(invoer.ticket_soort, 100) || 'Regular',
		zekerheid: ['hoog', 'middel', 'laag'].includes(invoer.zekerheid) ? invoer.zekerheid : 'laag',
		opmerkingen: kort(invoer.opmerkingen, 600)
	};
}
