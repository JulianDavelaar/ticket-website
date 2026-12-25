# Ticketmaatje

Prototype van een site voor doorverkoop van tickets.

- **Fase 1:** events en tickets tonen, winkelwagen.
- **Fase 2:** afrekenen via Mollie, **alleen in testmodus**.
- **Fase 3:** admin met werklijst ("te leveren") en voorraad, achter een wachtwoord.
- **Fase 4:** volledige refunds vanuit de admin, via Mollie.
- **Fase 5:** productieklaar: eigen CSRF-check met uitzondering voor de webhook, webhook-retries,
  deploy naar Vercel. Mollie blijft in testmodus.
- **Fase 6:** bevestigingsmail via Resend, en de pagina's voorwaarden, contact, privacy en retour
  (nog met placeholders).
- **Fase 7:** nieuwe opmaak (één themabestand), `/tickets`, `/hoe-het-werkt`, WhatsApp-knop,
  `/aanvragen` en `/nieuwsbrief` met double opt-in.
- **Fase 8:** merknaam Ticketmaatje op één plek, en een leesbaar ordernummer (`TM-7K3Q9X`).
- **Daarna:** alle bedrijfs- en beleidsgegevens in één bestand (zie hieronder).
- **Fase 9:** events en tickets beheren in `/admin/events`, ook vanaf je telefoon.
- **Fase 10:** restyle met het vossenlogo, diagonale strepen en stockfoto's; tickets per dag en
  soort; eventpagina als productpagina met eigen beschrijving en badges; `/faq`; vernieuwde
  `/aanvragen` en `/hoe-het-werkt`. Zie [Fase 10 in het kort](#fase-10-in-het-kort).
- **Live gaan met Mollie:** live-key toegestaan in Production, overal anders test; TEST/LIVE-balk in
  `/admin`. Zie [Mollie: test of live](#mollie-test-of-live).
- **Fase 11:** prijzen als "v.a. €X", Trustpilot (geleverd-mail, knop op `/bedankt`, optionele
  TrustBox), nieuwsbriefpopup, en alle afbeeldingen in één bestand
  (zie [Afbeeldingen vervangen](#afbeeldingen-vervangen)).
- **One-page:** de hele winkel staat op de homepage; het menu springt naar de secties. Zie
  [De homepage: alles op één pagina](#de-homepage-alles-op-één-pagina).

Stack: SvelteKit 3 (JavaScript), Supabase, Mollie, Resend, plain CSS, Vercel.

## Bedrijfsgegevens aanpassen

Alle bedrijfs- en beleidsgegevens staan in **één bestand:
[`src/lib/bedrijfsgegevens.js`](src/lib/bedrijfsgegevens.js)**. Pagina's, header, footer
en alle mails lezen hun waarden daaruit. Nergens anders in de code staat nog een
KvK-nummer, adres, contactadres of levertijd.

| Veld | Wat | Waar te zien |
|---|---|---|
| `bedrijfsnaam` | Officiële naam bij de KvK | Footer, homepage (Contact), /voorwaarden, /privacy, mail |
| `handelsnaam` | Merknaam (Ticketmaatje) | Header, paginatitels, mails, afzendernaam, Mollie-omschrijving |
| `kvkNummer`, `btwNummer` | KvK- en btw-nummer | Footer, homepage (Waarom, Contact), eventpagina, /voorwaarden, mail |
| `adres`, `postcode`, `plaats` | Vestigingsadres | Homepage (Contact), /voorwaarden, /privacy, mail |
| `email` | Contactadres | Hele site; antwoorden op mails en nieuwe aanvragen komen hier binnen |
| `telefoon` | Telefoonnummer, zoals het op de site moet staan | Homepage (Contact; leeg = geen telefoonregel) |
| `whatsappNummer` | Alleen cijfers met landcode, bv. `31612345678` | WhatsApp-knop en -links (leeg = geen WhatsApp) |
| `bereikbaarheid` | Wanneer je bereikbaar bent / reageert | Homepage (Contact) |
| `betaalmethode` | Bv. `iDEAL`; moet kloppen met je Mollie-dashboard | Homepage, eventpagina, /winkelwagen, /voorwaarden |
| `levertijd` | Complete tekst, dus mét "meestal binnen" | Homepage, eventpagina, bevestigingsmail, /voorwaarden |
| `terugbetaaltermijn` | "Binnen …" terugbetalen | Homepage, eventpagina, /retour, /voorwaarden |
| `servicekosten` | Tekst, bv. `geen` | /voorwaarden |
| `versieVoorwaarden`, `versiePrivacy` | Datum van de versie | /voorwaarden, /privacy |
| `bewaartermijn` | Hoe lang je bestelgegevens bewaart | /privacy |
| `heroTitel`, `heroTekst` | Belofte bovenaan de homepage | Homepage |
| `introductie` | Wie je bent, in één of twee zinnen | Homepage, onder "Waarom Ticketmaatje" |

- **`[[…]]` = nog invullen.** Zolang er een placeholder in het bestand staat, toont `/admin` welke
  velden het zijn. Alle placeholders in de hele site vinden: `grep -rn "[[" src`.
- **Na een wijziging:** lokaal ververst de dev-server vanzelf; de live site verandert pas na een
  nieuwe deploy.
- **Geen geheimen.** Dit bestand gaat ook naar de browser. Wachtwoorden en API-keys horen in `.env`.
- **`servicekosten` is alleen tekst.** De app rekent zelf geen servicekosten: de klant betaalt de
  som van de ticketprijzen. Wil je wel kosten rekenen, dan moet de prijsberekening aangepast worden.
- **Wat hier níet staat:**
  - `MAIL_VAN` (de afzender) blijft in `.env`, omdat die bij je Resend-domein hoort;
  - lange juridische teksten (aansprakelijkheid, klachtenregeling, herroeping, …) staan als
    placeholder in de pagina's zelf. Zie [Verplichte pagina's](#verplichte-paginas).

## Afbeeldingen vervangen

Alle foto's van de site staan in **één bestand**: [`src/lib/afbeeldingen.js`](src/lib/afbeeldingen.js).
De bestanden zelf staan in **`static/images/`** (en een kleinere versie in `static/images/klein/`).

**Snel een foto vervangen**
1. Zet het nieuwe bestand in `static/images/`, bv. `mijn-hero.webp`.
2. Zet in `afbeeldingen.js` bij de juiste plek `bestand: 'mijn-hero.webp'` en een nieuwe `alt`
   (wat er op de foto te zien is).
3. Haal `klein`, `breedte` en `hoogte` weg als je die niet hebt: dan gebruikt de site gewoon het
   grote bestand. Elke plek snijdt de foto zelf bij, dus de verhouding hoeft niet precies te
   kloppen; het onderwerp moet wel in het midden staan.

**Netjes, met WebP in twee maten**
1. Zet het origineel (JPG, PNG of WebP, zo groot als je hebt) in `scripts/stock-origineel/`, met
   dezelfde naam als in `afbeeldingen.js` maar je eigen extensie (bv. `mijn-hero.jpg` voor
   `mijn-hero.webp`). Die map staat niet in git.
2. Draai `node scripts/maak-afbeeldingen.mjs fotos`. Dat maakt `static/images/mijn-hero.webp`
   (max. 1600 px, onder 200 KB) en `static/images/klein/mijn-hero.webp` (480 px breed), en meldt
   welke `breedte` en `hoogte` je in `afbeeldingen.js` zet.

**Formaten per plek** (`PLEKKEN` in `afbeeldingen.js`)

| Plek | Waar op de site | Bijgesneden tot | Advies |
|---|---|---|---|
| `eventZonderFoto` | Event zonder eigen foto (kaarten, eventpagina). `null` = kleurverloop met de naam | 16:9 en een brede strook | 1600×900 px |

Altijd: WebP of JPG, liefst **onder 200 KB**, en alleen rechtenvrije foto's (Unsplash- of
Pexels-licentie, zonder festivallogo's, posters, herkenbare locaties met branding of herkenbare
artiesten). Zet de bron in de tabel bij [Stockfoto's](#stockfotos).

**Foto's die je in de admin kiest** (`FOTOBIBLIOTHEEK` in `afbeeldingen.js`)
- **Eventfoto wijzigen:** Admin → **Events** → het event → **Event bewerken** → kies onder "Foto van
  het event" een voorbeeldje → **Opslaan**. "Geen foto" geeft het kleurverloop (of
  `eventZonderFoto`).
- **Foto per tickettype:** op dezelfde pagina → **Foto per soort** → kies per dag + soort een foto →
  **Foto opslaan**. Zonder eigen foto staat de eventfoto erbij.
- **Een foto aan de keuzelijst toevoegen:** voeg een regel toe aan `FOTOBIBLIOTHEEK` met een uniek
  `id`, een `categorie` (`hero`, `techno`, `festival`, `concert` of `tickettype`), `bestand`, `alt`
  en de bron. Het `id` komt in de database; verander het dus niet meer zodra een event hem
  gebruikt. Het bestand of de alt-tekst van een bestaand id mag je wel vervangen: dan verandert
  hij overal waar hij gekozen is.

**Logo, favicon, deelplaatje en mail-logo** komen uit `static/logo.svg`: vervang dat bestand en draai
`node scripts/maak-afbeeldingen.mjs logo`.

## Starten

Je hebt Node.js 20 of nieuwer nodig (getest met Node 24).

1. **Database klaarzetten.** Voer in de Supabase **SQL Editor** na elkaar uit:
   1. [`supabase/schema.sql`](supabase/schema.sql): tabellen, Row Level Security en testdata (3 events, 8 tickets).
   2. [`supabase/fase2.sql`](supabase/fase2.sql): de kolom `tickets.order_id` en de databasefuncties
      voor reserveren en betalen.
   3. [`supabase/fase3.sql`](supabase/fase3.sql): de kolommen `betaald_op` en `geleverd_op` voor de
      werklijst. Dit bestand vervangt ook `verwerk_betaald()` uit fase 2.
   4. [`supabase/fase4.sql`](supabase/fase4.sql): refund-velden, de status `vervallen` en de
      functie `verwerk_refund()`.
   5. [`supabase/fase6.sql`](supabase/fase6.sql): de kolom `email_verzonden_op` voor de
      bevestigingsmail.
   6. [`supabase/fase7.sql`](supabase/fase7.sql): de tabellen `aanvragen` en `nieuwsbrief`.
   7. [`supabase/fase8.sql`](supabase/fase8.sql): de kolom `orders.ordernummer`. Dit bestand vervangt
      ook `reserveer_tickets()` uit fase 2.
   8. [`supabase/fase9.sql`](supabase/fase9.sql): events verbergen en verwijderen. Dit bestand
      vervangt `reserveer_tickets()` uit fase 8.
   9. [`supabase/fase10.sql`](supabase/fase10.sql): tickets krijgen een `dag` en `soort` (bestaande
      tickets worden omgezet), events een `beschrijving`, `website` en `afbeelding`, aanvragen een
      `event_id`, plus de functie `verkocht_sinds()` voor de badge "Veel gevraagd".
   10. [`supabase/fase11.sql`](supabase/fase11.sql): de kolom `orders.geleverd_mail_op` voor de
       geleverd-mail.
   11. [`supabase/fase12.sql`](supabase/fase12.sql): de kolom `events.zittend` (events met stoelen).
       De eerste keer worden events met rij/stoel-tickets meteen als zittend gemarkeerd.
   12. [`supabase/fase13.sql`](supabase/fase13.sql): de kolom `events.plaats` (woonplaats uit de
       CBS-lijst); `events.locatie` is voortaan alleen de zaal en mag leeg zijn. De eerste keer
       worden bestaande locaties gesplitst in zaal en plaats; onderaan staat welke events je zelf
       moet nalopen. Voer dit uit vóórdat de code met de plaatsvelden live gaat.
   13. [`supabase/fase14.sql`](supabase/fase14.sql): de kolommen `events.seo_titel` en
       `events.seo_beschrijving` (titel en omschrijving in Google). Voer dit uit vóórdat de code
       met "Nieuw event met AI" live gaat.
   14. [`supabase/fase15.sql`](supabase/fase15.sql): de kolom `events.uitgelicht` (handmatig
       vooraan bij Komende events op de homepage).

   Fase 2 tot en met 15 kun je veilig vaker uitvoeren. Voer je `fase2.sql` of `fase8.sql` opnieuw
   uit, voer dan daarna ook de latere bestanden weer uit (`fase3.sql`, `fase8.sql`, `fase9.sql`):
   die vervangen functies uit eerdere fases.
2. **Omgevingsvariabelen invullen.** Kopieer `.env.example` naar `.env` en vul alles in (zie hieronder).
3. **Tunnel starten** (nodig voor Mollie, zie [Testbetalingen](#testbetalingen-doen)).
4. **Installeren en starten:**
   ```bash
   npm install
   npm run dev
   ```
5. Open de site via je **tunnel-URL** (of via <http://localhost:5173> als je alleen wilt kijken).

Na een wijziging in `.env` herstart Vite de dev-server meestal vanzelf; gebeurt dat niet, herstart
hem dan zelf.

Online zetten: zie [Deployen naar Vercel](#deployen-naar-vercel).

## Werken met Paseo

[Paseo](https://getpaseo.com) start en bewaakt de dev-server, de tunnel en de agents die aan dit
project werken. De instellingen staan in [`paseo.json`](paseo.json); de afspraken waar agents zich
aan houden in [`CLAUDE.md`](CLAUDE.md).

### Scripts

Te starten en te stoppen in de app, bij de workspace:

| Script | Type | Wat het doet |
| --- | --- | --- |
| `dev` | service | `npm run dev`, op een poort die Paseo toewijst |
| `preview` | service | bouwt en start `npm run preview` |
| `build` | script | eenmalig `npm run build` |
| `tunnel` | script | cloudflared-tunnel, en zet de URL in `.env` |

### Poorten

Paseo geeft elke workspace een eigen poort uit **5173–5199** (`worktree.servicePorts` in
`paseo.json`) en zet die in de omgevingsvariabele `PASEO_PORT`. [`vite.config.js`](vite.config.js)
leest hem, zodat je in meerdere worktrees tegelijk een dev-server kunt draaien zonder botsing.
Buiten Paseo blijft het gewoon 5173. Welke poort je kreeg, zie je in de app bij het script `dev`.

### De tunnel

Het script `tunnel` start cloudflared én zet de nieuwe URL meteen in `.env` als `PUBLIC_BASE_URL`
(zie [`scripts/paseo-tunnel.mjs`](scripts/paseo-tunnel.mjs)). Dat scheelt de handmatige stap uit
[Testbetalingen doen](#testbetalingen-doen); Vite herstart de dev-server daarna vanzelf.
cloudflared moet wel geïnstalleerd zijn:

```bash
winget install --id Cloudflare.cloudflared
```

Start eerst `dev` en dan `tunnel`, zodat het script de juiste poort vindt.

### Een worktree per taak

Een agent die aan een taak werkt, krijgt een eigen map en branch (`branch-off` van `origin/main`).
Omdat `.env` in `.gitignore` staat, is zo'n verse checkout zonder hulp niet bruikbaar. Daarom
draait Paseo bij het aanmaken `worktree.setup` uit `paseo.json`:

1. [`scripts/paseo-worktree.mjs`](scripts/paseo-worktree.mjs) `setup` kopieert `.env` en
   `.env.local` uit de hoofdcheckout (bestaande bestanden worden niet overschreven);
2. `npm install`, want `node_modules` wordt niet gedeeld tussen worktrees.

Bij het opruimen draait `worktree.teardown` hetzelfde script met `teardown`, dat die kopie weer
verwijdert. Het script weigert iets te doen als bron en doel dezelfde map zijn, zodat een teardown
nooit de `.env` van je hoofdcheckout kan wissen.

`PUBLIC_BASE_URL` wijst daarna nog naar de tunnel van de hoofdcheckout. Moet je in die worktree
betalingen testen, start er dan het script `tunnel`.

### Geheimen en agents

`.env` bevat de Supabase-secret (die Row Level Security omzeilt), het admin-wachtwoord en de
API-keys. Drie dingen houden dat in toom:

- **In git komt het nooit.** `.gitignore` dekt `.env` en `.env.*`, en omdat dat bestand zelf in git
  zit, geldt het in elke worktree net zo goed.
- **Agents mogen het niet lezen.** `.claude/settings.json` weigert `Read` op `.env*`, en ook
  `git push` en `npm publish`. De dev-server leest `.env` gewoon als proces, dus de app werkt
  onverminderd. Let wel: dit is een drempel, geen muur — een agent die zelf een scriptje schrijft
  kan er alsnog bij.
- **Kopieën blijven niet slingeren,** dankzij de teardown hierboven.

Wat dit níét oplost: lokaal, preview en productie delen één Supabase-database (zie
[Wat er nog NIET werkt](#wat-er-nog-niet-werkt)). Zolang dat zo is, kan alles wat die secret in
handen krijgt bij de echte orders. Een apart Supabase-project voor ontwikkelen is de enige echte
oplossing.

### Automatiseringen

| Wat | Wanneer | Status |
| --- | --- | --- |
| **Backlog-agent** — pakt één punt uit [Wat er nog NIET werkt](#wat-er-nog-niet-werkt) op in een eigen worktree, draait de build, werkt de README bij, en commit of pusht **niets** | maandag 08:00 | actief |
| **Placeholder-bewaker** — telt de placeholders in `src` en meldt wat er nog open staat | vrijdag 16:00 | actief |

Pauzeren of aanpassen doe je in de app, onder Schedules. De backlog-agent draait onbewaakt en dus
in auto-modus, met harde grenzen in zijn opdracht: geen database, geen `.env`, geen push. Maandag
staat er dus werk in een losse worktree klaar dat jij nog moet nakijken en committen.

## Omgevingsvariabelen (`.env`)

| Variabele             | Waar te vinden                                                        | Waarvoor                                     |
| --------------------- | --------------------------------------------------------------------- | -------------------------------------------- |
| `SUPABASE_URL`        | Supabase → Project Settings → API → Project URL (**zonder** `/rest/v1`) | Adres van je database (heette vroeger `PUBLIC_SUPABASE_URL`) |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → Secret key (`sb_secret_…`)   | Server-side toegang tot de database          |
| `MOLLIE_API_KEY`      | Mollie Dashboard → Developers → API keys → **Test** API key (`test_…`). Lokaal altijd test; live alleen in Production (zie [Mollie: test of live](#mollie-test-of-live)) | Betalingen aanmaken en ophalen |
| `PUBLIC_BASE_URL`     | Lokaal: de URL die cloudflared je geeft. Op Vercel: leeg laten (zie [Deployen](#deployen-naar-vercel)) | Redirect na betalen en webhook-adres     |
| `ADMIN_PASSWORD`      | Zelf verzinnen, minimaal 12 tekens                                    | Inloggen op `/admin`                         |
| `ADMIN_SECRET`        | Zelf genereren, minimaal 32 tekens (zie [Admin](#admin))              | Ondertekenen van de admin-cookie             |
| `RESEND_API_KEY`      | resend.com → **API Keys** (`re_…`)                                     | Bevestigingsmail versturen                   |
| `MAIL_VAN`            | Afzender op een bij Resend geverifieerd domein (zie [Bevestigingsmail](#bevestigingsmail)) | Afzender van de mail       |

- **Validatie bij het opstarten.** De app stopt met een duidelijke melding als een waarde
  ontbreekt of fout is. Dat gebeurt bijvoorbeeld bij een live-key van Mollie, bij `/rest/v1`
  achter de Supabase-URL, of bij een `PUBLIC_BASE_URL` die niet met `https://` begint.
- **Geheimen.** De Supabase-URL en -secret, de Mollie-key en de admin-waarden worden alleen op de
  server gebruikt; gecontroleerd is dat ze niet in de browserbundel zitten. Commit `.env` nooit; hij
  staat in `.gitignore`, en `.vercelignore` houdt hem buiten een Vercel-deploy.
- **Ingebakken bij de build.** Alle variabelen zijn `static`: ze worden bij het bouwen in de app
  gezet. Na een wijziging moet je lokaal de server herstarten en op Vercel opnieuw deployen.

> **SvelteKit 3:** `$env/static/private` en `$env/static/public` zijn verouderd en werken zonder
> extra configuratie niet meer. Alle variabelen staan daarom gedeclareerd in [`src/env.js`](src/env.js),
> en de code importeert ze uit `$app/env/private` en `$app/env/public`. Nieuwe variabele? Zet hem
> eerst in `src/env.js`; de **waarde** hoort in `.env`. De alias `$lib` heet nu `#lib`.

## Testbetalingen doen

### 1. Tunnel opzetten
Mollie moet je app kunnen bereiken voor de webhook; `localhost` werkt daarvoor niet.

```bash
winget install --id Cloudflare.cloudflared
```

```bash
cloudflared tunnel --url http://localhost:5173
```

- cloudflared toont een URL zoals `https://iets-iets.trycloudflare.com`. Zet die in `.env` als
  `PUBLIC_BASE_URL` en herstart `npm run dev`.
- Een quick tunnel krijgt bij elke start een **nieuwe** URL. Dan moet je `.env` opnieuw aanpassen
  en de dev-server herstarten.
- `vite.config.js` staat `*.trycloudflare.com` al toe als hostnaam (`server.allowedHosts`).

### 2. Een betaling doorlopen
1. Open de site via de tunnel-URL. Zet tickets in je winkelwagen, vul een e-mailadres in en klik op **Afrekenen**.
2. Je komt op de testbetaalpagina van Mollie. Er wordt **geen echt geld** afgeschreven.
3. Kies **iDEAL** en een bank (bijvoorbeeld ABN AMRO). Je komt dan op Mollie's testpagina, waar
   je zelf de uitkomst kiest: `open`, `paid`, `failed`, `canceled` of `expired`. Klik daarna op
   **Ga verder**.
4. Bij `paid` stuurt Mollie je terug naar `/bedankt/<order-id>` en roept het tegelijk de webhook
   aan. Komt je eerder terug dan de webhook, dan zie je kort "We verwerken je betaling…".

**Let op, getest gedrag van Mollie.** In de gewone flow kiest de klant zelf de betaalmethode.
Kies je dan `failed`, `canceled` of `expired`, dan maakt Mollie die status **niet** definitief:
je komt terug bij de methodekeuze, zodat de klant het opnieuw kan proberen, en de betaling
blijft `open`. Hetzelfde gebeurt met "‹ Vorige pagina" terug naar de webshop. Er komt dan pas
een webhook als de hele betaling bij Mollie verloopt.

Om de mislukte paden toch te testen, maakt een hulpscript een order met **iDEAL vooraf gekozen**.
Dan zijn alle statussen direct definitief:

```bash
node --env-file=.env scripts/maak-testbetaling.cjs
```

Open de checkout-URL die het script toont, kies een bank en dan een status.

| Teststatus   | Wat de app doet                                                     | Wat je ziet op `/bedankt/…`        | Getest |
| ------------ | ------------------------------------------------------------------- | ---------------------------------- | ------ |
| `paid`       | order → `betaald`, tickets → `verkocht`                             | Bevestiging                        | ✓ gewone flow |
| `failed`     | tickets terug op `beschikbaar`, order blijft `open`                 | "Betaling niet gelukt"             | ✓ via script |
| `canceled`   | idem                                                                | "Betaling niet gelukt"             | ✓ via script |
| `expired`    | idem                                                                | "Betaling niet gelukt"             | ✓ met de SQL-test |
| `open` / `pending` / `authorized` | niets (nog geen eindstatus)                    | "We verwerken je betaling…" (ververst elke 3 s) | ✓ |

### 3. Debuggen
- **Server-log.** In de terminal van `npm run dev` zie je per stap een regel, met `[afrekenen]`,
  `[webhook]` of `[reserveringen]` ervoor.
- **Mollie Dashboard** (testmodus): onder Payments zie je elke betaling met haar status. In de
  details van een betaling staan ook de webhook-aanroepen en hun antwoord.
- **Database.** Kant-en-klare queries (laatste orders met hun tickets, een order alsnog op
  terugbetaald zetten, tickets vrijgeven) staan in [Handige SQL](#handige-sql).
- **Webhook met de hand opnieuw aanroepen.** Dat is veilig: de app haalt de echte status altijd
  zelf bij Mollie op.
  ```bash
  curl -X POST -d "id=tr_xxxxxxxx" https://iets-iets.trycloudflare.com/api/webhook
  ```

## Hoe het in elkaar zit

```
supabase/schema.sql                 Fase 1: tabellen, RLS, testdata
supabase/fase2.sql                  Fase 2: tickets.order_id + databasefuncties
supabase/fase3.sql                  Fase 3: orders.betaald_op / geleverd_op
supabase/fase4.sql                  Fase 4: refund-velden, status 'vervallen', verwerk_refund()
supabase/fase6.sql                  Fase 6: orders.email_verzonden_op
supabase/fase7.sql                  Fase 7: tabellen aanvragen en nieuwsbrief
supabase/fase8.sql                  Fase 8: orders.ordernummer (TM-…), nieuwe reserveer_tickets()
supabase/fase9.sql                  Fase 9: events.verborgen_op, verwijder_event(), nieuwe reserveer_tickets()
supabase/fase10.sql                 Fase 10: tickets.dag/soort/afbeelding, events.beschrijving/website/afbeelding,
                                    aanvragen.event_id/dag/soort, verkocht_sinds()
supabase/fase11.sql                 Fase 11: orders.geleverd_mail_op
supabase/fase12.sql                 Fase 12: events.zittend
supabase/fase13.sql                 Fase 13: events.plaats, locatie = zaal (optioneel), bestaande events gesplitst
supabase/fase14.sql                 Fase 14: events.seo_titel en events.seo_beschrijving
supabase/fase15.sql                 Fase 15: events.uitgelicht
src/lib/server/ai-listing.js        "Nieuw event met AI": Claude zoekt het event op en schrijft de listing
src/lib/data/woonplaatsen.json      Alle 2.502 woonplaatsen van Nederland (CBS), voor het veld "Plaats"
src/lib/data/bekende-locaties.js    Bekende zalen, stadions en festivalterreinen met hun plaats (zelf aanvullen)
scripts/woonplaatsen-ophalen.mjs    Haalt woonplaatsen.json opnieuw op bij het CBS (node scripts/woonplaatsen-ophalen.mjs)
src/lib/locatie.js                  Zoeken en controleren van plaats en zaal
src/lib/components/Autocomplete.svelte  Herbruikbaar zoekveld met suggesties (toetsenbord + mobiel)
src/lib/bekende-events.js           Bekende festivals, evenementen en locaties (alleen namen) voor de suggesties
static/logo.svg                     Het logo (olifant met ticket); bron voor alle logo-afbeeldingen
static/favicon.svg, favicon-32.png, apple-touch-icon.png, og-image.png, mail-logo.png
                                    Gemaakt door scripts/maak-afbeeldingen.mjs (niet met de hand aanpassen)
static/images/                      Alle foto's als WebP (groot + klein/), zie "Afbeeldingen vervangen"
scripts/maak-afbeeldingen.mjs       Maakt favicons, deelplaatje, mail-logo en de WebP-foto's opnieuw
src/lib/afbeeldingen.js             ALLE afbeeldingen: de reservefoto en de fotobibliotheek
src/lib/TrustBox.svelte             "Wat klanten zeggen" met de Trustpilot-widget (alleen als hij aan staat)
src/lib/NieuwsbriefFormulier.svelte Aanmeldformulier nieuwsbrief (homepage én popup)
src/lib/NieuwsbriefPopup.svelte     Nieuwsbriefpopup; src/lib/nieuwsbriefPopup.js onthoudt sluiten/aanmelden
src/lib/strepen.js                  De diagonale strepen op het deelplaatje (scripts/maak-afbeeldingen.mjs)
src/lib/Logo.svelte                 Het logo inline (neemt de tekstkleur aan)
src/lib/EventBeeld.svelte           Foto van een event, of een kleurverloop met de naam
src/lib/ticketgroepen.js            Groeperen per dag/soort, dagvolgorde, standaardwaarden
src/lib/Badges.svelte               "Nog maar X tickets" en "Veel gevraagd" (alleen uit echte data)
src/lib/Beloftes.svelte             "Waarom bij ons" (homepage en eventpagina; alleen ware claims)
src/lib/Stappen.svelte              "Zo werkt het" in genummerde stappen
src/lib/Zoekbalk.svelte             Zoekbalk met suggesties; src/lib/zoeken.js is de zoekfunctie
src/lib/AanvraagFormulier.svelte    Tickets aanvragen (homepage)
src/lib/VerkoopFormulier.svelte     Tickets aan ons verkopen (homepage en /tickets-verkopen)
src/lib/Veld.svelte                 Eén formulierveld: label, invoer en foutmelding
src/lib/verstuur.js                 Na versturen de bevestiging of het foute veld in beeld brengen
src/lib/EventKiezer.svelte          Toegankelijke combobox voor het eventveld bij Tickets aanvragen
src/lib/admin/FotoKiezer.svelte     Stockfoto kiezen in de admin (voorbeeldjes als radioknoppen)
src/env.js                          Declaratie (en controle) van de omgevingsvariabelen
src/hooks.server.js                 Stuurt oude pagina's door; CSRF-check; beschermt /admin; leest en valideert de winkelwagen
src/lib/server/csrf.js              De CSRF-check zelf, met WEBHOOK_PAD als enige uitzondering
src/lib/server/base-url.js          Publieke URL: PUBLIC_BASE_URL, of anders de Vercel-productie-URL
src/lib/server/supabase.js          Supabase-client + controleer()
src/lib/server/winkelwagen.js       Cookie lezen/schrijven en valideren
src/lib/server/mollie.js            Mollie-client + centNaarMollieBedrag()
src/lib/server/reserveringen.js     Wrappers om de databasefuncties, o.a. releaseExpiredReservations()
src/lib/server/admin-sessie.js      Admin-wachtwoord controleren, ondertekende sessie-cookie
src/lib/server/refunds.js           betaalOrderTerug() en refund-statussen ophalen bij Mollie
src/lib/refunds.js                  Teksten voor refund-redenen en -statussen
src/lib/admin/RefundFormulier.svelte  Knop "Terugbetalen" met bevestiging
src/lib/admin/MailStatus.svelte     Mailstatus per order + knop "Mail opnieuw sturen"
src/lib/admin/EventFormulier.svelte, TicketVelden.svelte, TicketKaart.svelte, EventRegel.svelte
                                    Onderdelen van /admin/events
src/lib/admin/BevestigKnop.svelte   Knop met bevestiging in twee stappen
src/lib/server/admin-events.js      Event- en ticketformulieren controleren, Nederlandse tijd, euro's, vrije slug
src/lib/slug.js                     Slug maken uit een naam (server én browser)
src/lib/server/mail.js              Bevestigingsmail opbouwen en versturen via Resend
src/lib/bedrijfsgegevens.js         Alle bedrijfs- en beleidsgegevens, op één plek
src/lib/Disclaimer.svelte           Disclaimer over doorverkochte tickets (footer + eventpagina)
src/lib/EventKaart.svelte           Eventkaart: datumblok op kleurverloop, prijs, aantal
src/lib/eventkleur.js               Kleurverloop per event (uit de slug) en het datumblok
src/lib/WhatsAppKnop.svelte         Zwevende WhatsApp-knop rechtsonder
src/lib/Honeypot.svelte             Onzichtbaar veld tegen spambots
src/lib/server/events.js            Komende events met beschikbare tickets (homepage, zoekbalk)
src/lib/server/aanvragen.js         Aanvraag controleren, opslaan en mailen
src/lib/server/aanbiedingen.js      Aangeboden tickets controleren, opslaan en mailen
src/lib/server/formulieren.js       E-mail/telefoon controleren, honeypot
src/lib/server/nieuwsbrief.js       Aanmelden (double opt-in), bevestigen, uitschrijven, tellingen
src/lib/analytics.js                Vercel Web Analytics (alleen winkel), URL's opgeschoond
src/lib/format.js                   formatEuro, formatDatum, formatDuur, formatKortDatum
src/thema.css                       ALLE kleuren, het lettertype en de maten van de winkel
src/app.css                         Opmaak van de winkel (gebruikt alleen variabelen uit thema.css)

src/routes/+layout.svelte           Root: alleen CSS en favicon
src/routes/(shop)/                  De winkel; "(shop)" telt niet mee in de URL
  +layout.*                           header met menu en winkelwagen, footer, WhatsApp-knop
  +page.*                             /                  de hele winkel: zoeken, events, aanvragen/verkopen,
                                                         waarom, hoe het werkt, FAQ, contact, nieuwsbrief
  tickets-verkopen/+page.*            /tickets-verkopen  zelfde verkoopformulier, eigen pagina voor Google
  event/[slug]/+page.*                /event/[slug]      productpagina: foto, beschrijving, tickets per dag/soort
  winkelwagen/+page.*                 /winkelwagen       actions "verwijderen" en "afrekenen"
  bedankt/[orderId]/+page.*           /bedankt/[id]      status van de bestelling
  nieuwsbrief/bevestigen/, uitschrijven/   links uit de mail (eerst een knop, dan pas de wijziging)
  voorwaarden/, privacy/, retour/   de verplichte pagina's (met placeholders)
src/routes/admin/                   De admin, met eigen layout (admin.css)
  login/+page.*                       /admin/login       inloggen
  uitloggen/+server.js                POST /admin/uitloggen
  +page.*                             /admin             werklijst + actions "geleverd", "terugbetalen", "mailOpnieuw"
  voorraad/+page.*                    /admin/voorraad    alle tickets met marge
  events/+page.*                      /admin/events      lijst van events
  events/nieuw/+page.*                /admin/events/nieuw   event aanmaken
  events/[id]/+page.*                 /admin/events/<id> event bewerken, verbergen, verwijderen; tickets beheren
  (werklijst ook: aanvragen met knop "Afgehandeld", aantal nieuwsbriefaanmeldingen)
src/routes/api/webhook/+server.js   POST /api/webhook    webhook van Mollie
scripts/maak-testbetaling.cjs       Testhulpje: order + iDEAL-testbetaling (zie Testbetalingen)
vite.config.js                      SvelteKit-config: adapter-vercel, ingebouwde CSRF-check uit,
                                    dev-poort uit PASEO_PORT (zie Werken met Paseo)
.vercelignore                       Houdt .env buiten een Vercel-deploy
CLAUDE.md                           Afspraken voor agents die aan dit project werken
paseo.json                          Paseo: scripts (dev, preview, build, tunnel), poortbereik,
                                    worktree-setup en de toon van branches en commits
scripts/paseo-tunnel.mjs            Start cloudflared en zet de URL in .env als PUBLIC_BASE_URL
scripts/paseo-worktree.mjs          Kopieert .env naar een nieuwe worktree en ruimt die kopie weer
                                    op (draait vanuit paseo.json: setup en teardown)
.claude/settings.json               Wat agents niet mogen: .env lezen, git push, npm publish
```

### Uitgangspunten
- **Server-side.** Alle database- en Mollie-aanroepen draaien op de server. Alles in een map
  `server/` kan SvelteKit niet naar de browser bundelen.
- **Bedragen.** Bedragen zijn overal integers in centen. Ze worden alleen omgezet:
  - naar Mollie, door `centNaarMollieBedrag()` (`4950` → `"49.50"`, zonder floats);
  - voor de weergave, door `formatEuro()`.
- **Inkoopprijs.** `inkoopprijs_cent` gaat nooit naar de browser.
- **Winkelwagen.**
  - Cookie `winkelwagen` met ticket-id's (`httpOnly`, 30 minuten geldig, maximaal 10 tickets).
  - Bij elk verzoek controleert `hooks.server.js` of de tickets nog `beschikbaar` zijn.

### CSRF-bescherming
- **Wat het tegenhoudt.** Een andere site die jouw browser een formulier laat versturen naar
  deze app, bijvoorbeeld een refund in de admin met jouw cookie.
- **Waarom een eigen check.** SvelteKit heeft deze check ingebouwd, maar zonder uitzonderingen per
  pad, en Mollie's webhook stuurt geen `Origin`. In SvelteKit 3 staat de optie als argument van de
  Vite-plugin in `vite.config.js`. Daar staat hij nu uit met `csrf: { trustedOrigins: ['*'] }`
  (`checkOrigin` bestaat in SvelteKit 3 niet meer).
- **De nagebouwde check** ([`src/lib/server/csrf.js`](src/lib/server/csrf.js), aangeroepen als
  eerste stap in `hooks.server.js`) weigert met **403**:
  - methodes POST, PUT, PATCH en DELETE;
  - met een formulier-content-type: `application/x-www-form-urlencoded`, `multipart/form-data`,
    `text/plain` of `application/x-sveltekit-formdata`. Hoofdletterongevoelig, dus `text/plaiN`
    telt mee. Een verzoek **zonder** content-type telt ook mee;
  - en een `Origin` die niet exact gelijk is aan de eigen origin. Een ontbrekende `Origin` en
    `Origin: null` worden dus ook geweigerd.
- **Eén uitzondering:** `WEBHOOK_PAD = '/api/webhook'`, exact vergeleken. `/API/webhook` en
  `/api/webhook/x` worden gewoon geweigerd.
  - Dat is veilig, omdat de webhook niets uit het verzoek vertrouwt behalve het payment-id, en de
    status altijd zelf bij Mollie ophaalt.
- **Alleen buiten dev**, net als de ingebouwde check. Via de tunnel ziet de dev-server `http://`
  terwijl de browser `https://` als `Origin` stuurt. In `npm run preview` en op Vercel staat de
  check aan.
- **Logregel:** geweigerde verzoeken komen in de server-log als `[csrf] geweigerd: …`.

### Afrekenen (`/winkelwagen`, action `afrekenen`)
1. **Reserveren in één transactie.** `reserveer_tickets()` in de database:
   - vergrendelt de tickets en controleert of ze allemaal `beschikbaar` zijn;
   - zet ze op `gereserveerd` (20 minuten) met `order_id`;
   - maakt de order (`open`, bedrag uit de database) en de `order_tickets` aan.

   Is een ticket niet meer beschikbaar, dan verandert er niets en gaat het uit de winkelwagen.
2. **Mollie-betaling aanmaken** en `mollie_payment_id` opslaan. Gaat dat mis, dan draait
   `annuleer_reservering()` alles terug: tickets vrij, order weg.
3. **Doorsturen.** De winkelwagen-cookie wordt geleegd en de klant gaat naar Mollie.

### Webhook (`POST /api/webhook`)
- **Status alleen van Mollie.** Mollie stuurt alleen een payment-id. De app haalt de betaling
  op met `payments.get(id)` en vertrouwt verder niets uit het verzoek.
- **Order opzoeken** via `mollie_payment_id`.
- **Terugbetaalde order: niets doen.** Mollie roept de webhook ook aan bij een refund, en de
  betaling blijft dan `paid`. Staat de order op `terugbetaald`, dan stopt de webhook direct (nog
  vóór de Mollie-aanroep). De databasefuncties zouden zo'n order ook niet aanraken, want ze passen
  alleen `open` orders aan, maar de check staat er expliciet.
- **Afhandeling per status:**
  - `paid` → `verwerk_betaald()`;
  - `expired`, `failed` of `canceled` → `geef_tickets_vrij()`;
  - de rest → niets.
- **Idempotent.** De databasefuncties vergrendelen de order en doen niets als die al verwerkt is.
- **Antwoord: 200 of 500.**

  | Situatie | Antwoord |
  |---|---|
  | Ongeldig of onbekend payment-id, order bestaat niet | 200 (niets te doen) |
  | Order al verwerkt of terugbetaald | 200 |
  | Succesvol verwerkt | 200 |
  | Mollie niet bereikbaar of geeft een fout | **500** |
  | Databasefout | **500** |
  | Elke andere, onverwachte fout | **500** |

  - **Bij een 500** probeert Mollie het later opnieuw: volgens Mollie tot 10 keer, verspreid over
    ongeveer 26 uur. Dat is veilig, want de verwerking is idempotent.
  - **In de log** staat dan `[webhook] RETRY <payment-id>: <wat er misging>`.
- **Dankzij `tickets.order_id`** raakt een webhook alleen tickets van zijn eigen order. Een late
  `expired` geeft dus nooit de reservering van iemand anders vrij.

### Bedankpagina (`/bedankt/[orderId]`)
Leest alleen uit de eigen database:

| Situatie | Wat de pagina toont |
|---|---|
| `betaald` of `geleverd` | Bevestiging, met de melding dat de tickets handmatig gemaild worden |
| `open`, en er zijn nog tickets voor deze order gereserveerd | "We verwerken je betaling…", met een meta refresh van 3 seconden |
| `open`, zonder gereserveerde tickets (betaling mislukt of verlopen) | "Betaling niet gelukt" |
| Onbekende order | 404 |

### Verlopen reserveringen
- `releaseExpiredReservations()` zet tickets met een verlopen `gereserveerd_tot` terug op `beschikbaar`.
- Hij draait bij het laden van `/`, `/event/[slug]` en `/bedankt/[orderId]`.
- `reserveer_tickets()` voert hem ook zelf eerst uit.
- Hij draait ook bij `/admin/voorraad`, zodat de tellingen kloppen.
- Er is geen cron.

## Admin

### Instellen
1. Voer [`supabase/fase3.sql`](supabase/fase3.sql) uit in de Supabase SQL-editor.
2. Kies een wachtwoord van minimaal 12 tekens en zet het in `.env` als `ADMIN_PASSWORD`.
3. Genereer een `ADMIN_SECRET`. Dat is een willekeurige sleutel waarmee de server de
   login-cookie ondertekent; je hoeft hem niet te onthouden.
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Zet de uitkomst (64 tekens) in `.env` als `ADMIN_SECRET`.
4. Herstart `npm run dev`. Zonder deze twee waarden start de app niet.

### Inloggen
- **Via de tunnel:** ga naar `https://<jouw-tunnel>/admin` en vul het wachtwoord in. Je blijft
  7 dagen ingelogd. Uitloggen kan rechtsboven.
- **Lokaal:** `http://localhost:5173/admin` werkt in Chrome, Edge en Firefox. Safari accepteert
  de beveiligde cookie niet op `http://`; gebruik daar de tunnel.
- **Iedereen uitloggen:** wijzig `ADMIN_SECRET` en herstart. Alle bestaande cookies zijn dan
  ongeldig, ook een eventueel gestolen exemplaar.

### Hoe de beveiliging werkt
- **Toegang via de hook.** `hooks.server.js` laat elke `/admin`-route (ook data-verzoeken en
  form actions) alleen door met een geldige cookie. De enige uitzondering is `/admin/login`.
  Zonder geldige cookie ga je naar de login.
- **Wachtwoord.** Het wachtwoord wordt vergeleken met `crypto.timingSafeEqual`, op de SHA-256 van
  beide. Zo duurt de vergelijking altijd even lang, ook bij een verschillende lengte.
- **Fout wachtwoord.** Bij een fout wachtwoord wacht de server 1 seconde voordat hij antwoordt.
- **Cookie.** `admin_sessie` bevat `<vervaltijd>.<HMAC-SHA256 met ADMIN_SECRET>`, met
  `httpOnly`, `secure`, `sameSite=strict` en `path=/admin`.
  - De server controleert de handtekening en de vervaltijd zelf.
  - Het wachtwoord zit niet in de cookie.

### Werklijst (`/admin`)
1. **Te leveren.** Betaalde orders, de oudste betaling bovenaan. Na 24 uur zijn ze rood met het
   label "Urgent".
   - Het e-mailadres is een `mailto:`-link met het ordernummer al in het onderwerp.
   - Was een ticket na een late betaling al aan iemand anders gegeven, dan is dat ticket
     doorgestreept en staat er een waarschuwing bij.
   - **Geleverd** zet de order op `geleverd` (alleen als hij nog op `betaald` stond) en stuurt je
     terug naar de werklijst. Een refresh herhaalt de actie dus niet.
2. **Recent geleverd.** De laatste 20.
3. **Terugbetaald.** De laatste 20, met reden, refund-id en de actuele status bij Mollie (zie
   hieronder).
4. **Openstaand.** `open` en ouder dan 30 minuten: afgebroken betalingen, alleen ter info.

Bij elke order in "Te leveren" en "Recent geleverd" staat **Terugbetalen**.

### Terugbetalen
1. **Bevestigen.** Tik op **Terugbetalen**. Er klapt een blok open met het bedrag en een
   verplichte reden:
   - **Ticket niet verkregen** → de tickets worden `vervallen` (niet meer te koop);
   - **Koper zag ervan af** → de tickets gaan terug op `beschikbaar` (weer te koop).

   Bij een al geleverde order staat er een waarschuwing: de koper heeft het ticket dan al.
2. **Uitvoeren.** **Bevestig terugbetaling** voert het uit:
   1. De server controleert de order: `betaald` of `geleverd`, en nog geen refund.
   2. Mollie maakt een refund van het **volledige** bedrag. Weigert Mollie, dan verandert er
      niets en zie je Mollie's melding letterlijk.
   3. In één databasetransactie (`verwerk_refund()`):
      - refund-id, reden en tijdstip opslaan;
      - order op `terugbetaald`;
      - tickets aanpassen. Alleen tickets die echt bij deze order horen worden aangeraakt.

Twee keer snel klikken levert geen dubbele refund op: Mollie krijgt een vaste idempotency key
(`refund-<order-id>`).

### Status van een refund
Een refund is bij Mollie niet meteen uitbetaald. De status staat bovenaan na het terugbetalen, en
live in de sectie "Terugbetaald":

| Status bij Mollie | Wat je ziet | Betekenis |
|---|---|---|
| `queued` | **Gele waarschuwing:** "Wacht op saldo – stort geld in het Mollie-dashboard" | Niet genoeg saldo; de koper heeft nog niets |
| `pending` / `processing` | "Wordt verwerkt" | Onderweg |
| `refunded` | "Uitbetaald aan de koper" | Klaar |
| `failed` / `canceled` | **Rood** | Niet uitbetaald; zelf uitzoeken in het Mollie-dashboard |

Lukt het ophalen bij Mollie niet (binnen 5 seconden), dan staat er "status onbekend" en werkt de
rest van de pagina gewoon.

### Een refund testen in testmodus
1. **Betaalde testorder maken.** Rond een testbetaling af met de status `paid`, via de gewone
   flow of met `node --env-file=.env scripts/maak-testbetaling.cjs`. De order staat daarna onder
   "Te leveren".
2. **Terugbetalen.** Kies in `/admin` bij die order **Terugbetalen**, kies een reden en bevestig.
3. **Controleren:**
   - Bovenaan staat de refund-status. In testmodus blijft een refund op `pending` staan
     ("Wordt verwerkt"); hij gaat daar niet vanzelf door naar `refunded`.
   - De order staat onder "Terugbetaald".
   - In `/admin/voorraad` is het ticket `vervallen` of weer `beschikbaar`.
4. **In Mollie:** in het Mollie Dashboard (testmodus) → Payments → de betaling zie je de refund.
   Mollie roept ook de webhook aan; in de log zie je
   `[webhook] … order is terugbetaald, niets gedaan`.
5. **Foutpad testen:** betaal een testbetaling eerst rechtstreeks terug in het Mollie Dashboard
   en probeer het daarna in de admin. Mollie weigert dan ("A duplicate refund has been
   detected"), je ziet die melding in het refund-blok en bovenaan, en de order blijft `betaald`.
   Zet zo'n order daarna in de database op `terugbetaald` (zie [Handige SQL](#handige-sql)).
6. **`queued`** krijg je in testmodus niet zomaar (testsaldo is geen echt saldo). De weergave
   kun je bekijken met `/admin?terugbetaald=<order-id>&refundstatus=queued`.

### Voorraad (`/admin/voorraad`)
- **Tabel:** alle tickets met inkoop, verkoop, marge en status. Alleen lezen.
- **Overzicht bovenaan:** de aantallen per status (beschikbaar, gereserveerd, verkocht, vervallen)
  en de totale marge op verkochte tickets. Vervallen tickets tellen niet mee in de marge.
- **Inkoopprijs:** komt alleen in de admin voor (hier en bij [Events](#events-beheren-adminevents)), achter de login.

### Events beheren (`/admin/events`)
Gemaakt voor een telefoon: één kolom, grote knoppen, en prijsvelden openen het cijfertoetsenbord.

- **Lijst:** de komende events met per status het aantal tickets. Verborgen en voorbije events
  staan in inklapbare blokken eronder. Tik op een event om het te openen.
- **Nieuw event:** naam, datum en tijd (**Nederlandse tijd**; zomer- en wintertijd gaan vanzelf
  goed), locatie en slug.
  - **Slug:** loopt mee met de naam terwijl je typt ("Lowlands 2027" → `lowlands-2027`), totdat je
    hem zelf aanpast. Bestaat hij al, dan komt er `-2`, `-3`, … achter.
  - **Datum:** moet in de toekomst liggen. Bij bewerken alleen als je de datum verandert, zodat je
    een voorbij event nog wel kunt hernoemen.
- **Beschrijving, website en foto** (onder "Event bewerken"): een korte tekst in je eigen woorden
  (lege regel = nieuwe alinea; neem geen tekst over van de organisator), de officiële site
  (alleen `https://`, verschijnt als "Meer info op de officiële site") en een stockfoto. Geen foto
  gekozen? Dan toont de winkel een kleurverloop met de eventnaam.
- **Dag en soort:** elk ticket heeft een **dag** (Vrijdag, Zaterdag, Zondag, Weekend, … of leeg
  bij een eendaags event) en een **soort** (Regular, Staanplaats, Early Entrance, VIP, …). Beide
  velden tonen suggesties: de dagen van dit event, de soorten van alle events en de
  standaardwaarden. Een nieuwe waarde typ je gewoon in. De winkel groepeert de tickets per dag en
  soort; de kolom `type` ("Zaterdag · Regular") vult de database zelf.
- **Foto per soort:** in het blok "Foto per soort" kies je per dag + soort een foto (bv. publiek,
  podium, lounge). Zonder eigen foto staat de eventfoto ernaast.
- **Tickets toevoegen:** dag, soort, inkoopprijs, verkoopprijs en aantal. Bij aantal 3 komen er 3 losse
  rijen, in één keer (alles of niets, maximaal 50 per keer). De verkoopprijs moet hoger zijn dan
  € 0, de inkoopprijs mag 0 zijn. Je mag `12,50` of `12.50` typen. Ligt de verkoopprijs onder de
  inkoopprijs, dan zie je de marge in rood, maar opslaan mag. Bij een voorbij event kun je geen
  tickets meer toevoegen.
- **Per ticket:**

  | Status | Wat kan er |
  |---|---|
  | `beschikbaar` | **Bewerken** (dag, soort en prijzen) en **Op vervallen zetten** |
  | `gereserveerd`, `verkocht` | Alleen bekijken, met het ordernummer erbij |
  | `vervallen` door jezelf | **Terugzetten naar beschikbaar** |
  | `vervallen` door een refund | Alleen bekijken |

  Is een ticket intussen gereserveerd of verkocht (iemand rekent net af), dan verandert er niets
  en krijg je een melding. De database controleert de status bij elke wijziging opnieuw.
- **Bevestigen in twee stappen:** vervallen, terugzetten, verbergen en verwijderen klappen eerst
  een blok open met een vraag. Pas de tweede knop ("Ja, …") voert het uit.
- **Verbergen:** het event verdwijnt van de homepage, de eventpagina geeft een 404,
  en tickets ervan gaan uit iemands winkelwagen. Ook `reserveer_tickets()` weigert ze, dus
  afrekenen kan echt niet meer. Orders en tickets blijven bewaard; met **Weer tonen** staat het
  event terug in de winkel.
- **Verwijderen:** alleen als geen enkel ticket ooit in een order heeft gezeten, ook niet in een
  afgebroken betaling. Dan verwijdert `verwijder_event()` (fase9.sql) het event en zijn tickets in
  één keer. Anders zie je geen verwijderknop en kun je het event alleen verbergen.

### Event-suggesties en zittende events
- **Bekende events:** [`src/lib/bekende-events.js`](src/lib/bekende-events.js) bevat zo'n 70
  namen van Nederlandse festivals, evenementen en concertlocaties (alleen namen, geen datums). Zelf
  aanvullen: voeg een regel toe met `naam` en `soort` (`festival`, `evenement` of `locatie`).
- **Admin, nieuw event:** het veld "Naam" stelt namen voor uit die lijst plus de events die al
  bestaan. Staat het er niet tussen, typ dan gewoon; het wordt als nieuw event opgeslagen.
- **Tickets aanvragen:** de eventkiezer toont eerst de events die we verkopen (met datum), en na twee
  letters ook bekende namen die we (nog) niet verkopen, met "nog niet in de verkoop, je kunt hem
  aanvragen". Kies je zo'n naam, dan vul je zelf de datum in, net als bij vrij typen.
- **Zittend event** (vinkje onder "Event bewerken", standaard uit, kolom `events.zittend`):
  - aan: bij "Tickets toevoegen" stelt de admin zitplaatsen voor (Zitplaats, Balkon, Parterre, VIP
    en bestaande soorten met rij/stoel);
  - uit (staand event of festival): Regular, Early Entrance, VIP en Camping, plus soorten zonder
    rij/stoel die al bij andere events voorkomen;
  - de soorten van het event zelf staan er altijd bij, en vrij typen kan altijd.

## Bevestigingsmail

### Hoe het werkt
- **Moment van versturen.** De webhook stuurt de mail direct nadat een order op `betaald` is gezet
  ([`src/lib/server/mail.js`](src/lib/server/mail.js)).
- **Inhoud:** bedrag, ordernummer, en per ticket het event, de datum, de locatie en het type. Verder
  staat erin dat de tickets met de hand volgen (meestal binnen `levertijd`) met een tweede mail,
  plus de disclaimer, het contactadres (`email`) en de bedrijfsgegevens, allemaal uit
  [`bedrijfsgegevens.js`](src/lib/bedrijfsgegevens.js). Antwoorden gaan naar `email`. De mail is plain text én HTML, zonder afbeeldingen.
- **Idempotent.**
  - Staat `orders.email_verzonden_op` al ingevuld, dan gaat er niets de deur uit.
  - Het tijdstip wordt pas ná een geslaagde verzending opgeslagen.
  - De webhook stuurt ook een vaste idempotency key mee (`bevestiging-<order-id>`): twee
    gelijktijdige webhooks leveren dus één mail op.
- **Een mislukte mail laat de webhook nooit falen.** De betaling is dan al verwerkt. De fout komt in
  de log als `[mail] MISLUKT voor order …`, en de webhook antwoordt gewoon 200.
- **In `/admin`** staat bij elke order "✉ Mail verstuurd <tijd>" of "✉ Geen bevestiging verstuurd".
  In het tweede geval staat er een knop **Mail opnieuw sturen**; mislukt die, dan zie je de melding
  van Resend.
- **Placeholders.** Zolang `src/lib/bedrijfsgegevens.js` nog `[[…]]` bevat, toont `/admin` een gele
  waarschuwing, omdat die placeholders anders in de mail aan klanten komen.

### Resend instellen
1. Maak een account op resend.com en een API-key (**API Keys**). Zet die in `.env` als
   `RESEND_API_KEY`.
2. **Zonder eigen domein:** zet `MAIL_VAN=onboarding@resend.dev`. Resend laat je dan alleen mailen
   naar je eigen Resend-accountadres en naar testadressen zoals `delivered@resend.dev`. Echte
   klanten krijgen zo nog **geen** mail.
3. **Met eigen domein** (zie [Eigen domein](#eigen-domein)):
   1. Voeg je domein toe onder **Domains**.
   2. Zet de DNS-records die Resend toont bij je domeinbeheerder en wacht tot Resend "Verified" zegt.
   3. Zet dan bijvoorbeeld `MAIL_VAN=tickets@jouwdomein.nl`.

### Testen
- **Testbestelling.** Plaats een bestelling met als e-mailadres `delivered@resend.dev` (Resend's
  testadres) en betaal met `paid`.
- **In `/admin`:** de order toont "✉ Mail verstuurd". Wat Resend precies verstuurde, zie je op
  resend.com onder **Emails**.
- **Opnieuw sturen testen.** Zet `email_verzonden_op` van een testorder leeg en gebruik de knop:
  ```sql
  update orders set email_verzonden_op = null where id = '<order-id>';
  ```

## Geleverd-mail ("Je tickets zijn verstuurd")
- **Wanneer:** zodra je in de werklijst op **Geleverd** klikt. Doe dat pas nadat je de tickets zelf
  hebt gemaild: de mail zegt dat ze verstuurd zijn.
- **Inhoud:** ordernummer, de tickets, een tip om in de spammap te kijken, het contactadres en
  (als `trustpilotUrl` is ingevuld) de knop **Laat een review achter op Trustpilot**.
- **Naar iedereen:** elke order die op geleverd komt, krijgt de mail. Er wordt niet gefilterd op
  tevreden klanten; Trustpilot verbiedt dat (zie [Trustpilot](#trustpilot)).
- **Eén keer:** `orders.geleverd_mail_op` (fase11.sql) wordt pas na een geslaagde verzending
  gevuld, en de knop stuurt een idempotency key mee (`geleverd-<order-id>`).
- **Mislukt?** Dan blijft de order wél op geleverd. Bovenaan "Recent geleverd" staat een melding,
  en bij de order een knop **Geleverd-mail sturen**. Orders die vóór deze fase al geleverd waren,
  hebben die knop ook: klik alleen als je ze die mail alsnog wilt sturen.

## Trustpilot
Instellen in [`src/lib/bedrijfsgegevens.js`](src/lib/bedrijfsgegevens.js); leeg = uit.

| Veld | Waarvoor |
|---|---|
| `trustpilotUrl` | Link om een review te schrijven (bv. `https://nl.trustpilot.com/evaluate/ticketmaatje.nl`). Knop in de geleverd-mail en op `/bedankt` |
| `trustpilotProfielUrl` | Je openbare profiel; link onder de widget zolang die laadt |
| `trustpilotBusinessUnitId`, `trustpilotTemplateId`, `trustpilotWidgetHoogte` | Uit de TrustBox-code in je Trustpilot-dashboard (`data-businessunit-id`, `data-template-id`, `data-style-height`) |
| `toonReviewWidget` | `true` = sectie "Wat klanten zeggen" op de homepage. Standaard `false` |

- **Uitnodigen:** iedere klant met een geleverde order krijgt dezelfde neutrale vraag ("Hoe was het
  bestellen bij ons? We horen het graag, ook als er iets beter kan."), in de geleverd-mail en op
  `/bedankt` (alleen zichtbaar als de order op geleverd staat). Er is geen selectie en geen
  beloning.
- **Widget:** pas als `toonReviewWidget` op `true` staat én business unit id en template id zijn
  ingevuld, verschijnt de sectie. Anders staat er niets, ook geen lege kop. Het script van
  Trustpilot (`widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js`) wordt pas dan
  geladen, en daarna `Trustpilot.loadFromElement()` aangeroepen, zoals Trustpilot dat voor
  single-page apps voorschrijft.
- **Welke TrustBox?** Kies er een in je Trustpilot-dashboard (**Integrations → TrustBox**) en neem
  de waarden over uit de HTML-code die je daar krijgt. Niet elke TrustBox zit in het gratis plan.
- **Geen eigen reviews:** er staan geen reviews in de code of de database; alles komt van
  Trustpilot.
- **Privacy:** staat de widget aan, dan meldt `/privacy` dat Trustpilot je IP-adres ziet en cookies
  kan plaatsen (met een placeholder om na te laten kijken).

## Verplichte pagina's

| Pagina | Wat erop staat |
|---|---|
| `/voorwaarden` | Algemene voorwaarden: wie wij zijn, doorverkochte tickets, prijzen, levering, niet leverbaar, ongeldig verklaard, aansprakelijkheid, klachten |
| Homepage, `#contact` | Bedrijfsnaam, adres, e-mail, telefoon, KvK, btw |
| `/privacy` | Welke gegevens, waarvoor, hoe lang, verwerkers (Supabase, Mollie, Resend, Vercel), cookies, verwijdering |
| `/retour` | Herroeping en wanneer/hoe er terugbetaald wordt |

- **Links:** de footer van elke winkelpagina linkt naar alle vier.
- **Disclaimer:** wettelijk moeten kopers weten dat een doorverkocht ticket ongeldig kan worden
  verklaard. Dat staat klein en rustig op elke eventpagina (onderaan), in de footer, in één regel
  vlak boven **Afrekenen** en onderaan de bevestigingsmail. De volledige uitleg staat in
  `/voorwaarden` (artikel 6), en korter bij de FAQ op de homepage.
- **Geen verzonnen juridische tekst.** Er staan alleen kopjes, feitelijke beschrijvingen van wat de
  site doet, en placeholders `[[…]]`.
- **Lijstje per pagina.** Onderaan elk `.svelte`-bestand staat een HTML-comment met wat je nog moet
  invullen. Svelte haalt die comments weg uit de pagina, dus bezoekers zien ze niet.

### Alle placeholders

**Korte gegevens** (adres, KvK, contact, levertijd, terugbetaaltermijn, versiedatums, …) vul je in
in [`src/lib/bedrijfsgegevens.js`](src/lib/bedrijfsgegevens.js); zie
[Bedrijfsgegevens aanpassen](#bedrijfsgegevens-aanpassen). "Geregistreerd bedrijf" bij
Waarom Ticketmaatje verschijnt vanzelf zodra `kvkNummer` is ingevuld.

**Per pagina, in het `.svelte`-bestand zelf:**

| Pagina | Placeholders |
|---|---|
| Alle drie | `[[CONCEPT …]]`-blok bovenaan (weghalen als de pagina klaar is) |
| `/voorwaarden` | `[[TOEPASSELIJKHEID]]`, `[[TOELICHTING]]` (doorverkochte tickets), `[[PRIJZEN]]`, `[[MOMENT VAN BETALING]]`, `[[LEVERING]]`, `[[WAT ER VERDER GEBEURT]]` (niet leverbaar), `[[GEVOLGEN]]` (ongeldig verklaard), `[[AANSPRAKELIJKHEID]]`, `[[KLACHTENREGELING]]`, `[[TOEPASSELIJK RECHT EN BEVOEGDE RECHTER]]` |
| `/privacy` | `[[AANVULLEN]]`, `[[ANDERE DOELEN]]`, `[[GRONDSLAG]]`, `[[VESTIGINGSLAND / REGIO VAN DE DATABASE]]`, `[[VERWIJZING NAAR PRIVACYVERKLARING MOLLIE]]`, `[[VESTIGINGSLAND]]` (Resend, Vercel), `[[VERWERKERSOVEREENKOMSTEN]]`, `[[COOKIETEKST]]`, `[[REACTIETERMIJN EN UITZONDERINGEN]]`, `[[KLACHT BIJ DE AUTORITEIT PERSOONSGEGEVENS]]` |
| `/retour` | `[[HERROEPINGSRECHT]]`, `[[VOORWAARDEN EN BEDRAG]]` (niet leverbaar), `[[VOORWAARDEN]]` (afgelast/verplaatst, ongeldig verklaard), `[[ANDERE SITUATIES]]`, `[[WAT JE NOG MEER MOET MEESTUREN]]` |
| `/privacy` (fase 7) | `[[NIEUWSBRIEF: hoe lang je aanmeldgegevens bewaart na uitschrijven]]`, `[[WHATSAPP: rol van Meta en verwijzing naar hun privacybeleid]]`, `[[STATISTIEKEN: …]]` (Vercel Web Analytics) |

**Laten nakijken**, naast de placeholders:
- **Herroepingsrecht:** geldt het wettelijke herroepingsrecht (bedenktijd) voor tickets voor een
  evenement op een vaste datum?
- **Bewaartermijn:** in verband met de fiscale bewaarplicht.
- **Mag doorverkoop?** Is doorverkoop, en eventueel verkoop boven de nominale waarde, toegestaan
  voor de evenementen die je verkoopt?
- **Accepteert Mollie het?** Vraag Mollie of doorverkoop van tickets voor jouw account is
  toegestaan, vóór de beoordeling van je site.
- **Feitelijke zinnen:** de pagina's bevatten ook feitelijke beschrijvingen van wat de site doet
  (welke gegevens, welke cookies, terugbetaling via Mollie, levering per mail). Laat die ook
  meelezen.
- **Beloftes op de site:** "geld volledig terug als we niet kunnen leveren" (homepage,
  eventpagina) moet hetzelfde zeggen als /voorwaarden en /retour. "Veilig betalen met …"
  (`betaalmethode`) klopt alleen als die methode in je Mollie-profiel aan staat.
- **Nieuwsbrief:** de tekst bij de twee vinkjes (toestemming per kanaal).

Alle placeholders vinden:
```bash
grep -rn "\[\[" src
```

## Eigen domein

Er staat geen vaste eigen URL in de code. Redirect, webhook en de link in de bevestigingsmail lopen
allemaal via `PUBLIC_BASE_URL`, of anders de Vercel-productie-URL (zie
[`src/lib/server/base-url.js`](src/lib/server/base-url.js)). De enige vaste URL in de code is
`https://www.mollie.com`: het domein van Mollie's betaalpagina, waar we naartoe mogen doorsturen.

Als je domein er is:
1. **Vercel:** project → **Settings → Domains** → domein toevoegen, en de DNS-records instellen die
   Vercel toont.
2. **Vercel:** zet `PUBLIC_BASE_URL` onder Environment Variables, zonder `/` aan het eind. Gebruik
   precies de variant waar Vercel **niet** naar doorverwijst. Stuurt `jouwdomein.nl` door naar
   `www.jouwdomein.nl` (te zien onder Settings → Domains), gebruik dan `https://www.jouwdomein.nl`.
   - Anders gaat elke webhook eerst via een 308-doorverwijzing. Mollie volgt die (getest), maar
     het is een onnodige extra stap die je niet wilt laten afhangen van het gedrag van een andere
     partij.
3. **Resend:** verifieer het domein (zie [Resend instellen](#resend-instellen)) en zet `MAIL_VAN`
   in Vercel op een adres op dat domein.
4. **Mollie Dashboard:** pas de website-URL van je profiel aan naar het nieuwe domein.
5. **Opnieuw deployen**, want de variabelen worden bij de build ingebakken:
   ```bash
   npx vercel deploy --prod
   ```
6. Loop de [checklist na de deploy](#checklist-na-de-deploy) opnieuw af op het nieuwe domein.

Betalingen die vóór de wissel zijn aangemaakt, houden hun oude webhook-URL. De oude
`*.vercel.app`-URL blijft werken, dus die komen gewoon aan.

## Fase 10 in het kort

### Logo en afbeeldingen
- **Bron:** [`static/logo.svg`](static/logo.svg), lijnwerk met `fill="currentColor"`. In de header
  en footer staat het inline (`src/lib/Logo.svelte`), zodat het de tekstkleur aanneemt.
- **Afgeleide bestanden** maakt `node scripts/maak-afbeeldingen.mjs logo` (met `sharp`, een
  devDependency): `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` (180×180),
  `og-image.png` (1200×630, het deelplaatje voor WhatsApp en sociale media) en `mail-logo.png`
  (mailprogramma's tonen geen SVG). Nieuw logo of nieuwe kleuren? Draai het script opnieuw.
- **Hover op het logo:** een lichtblauw rondje en een kleine schaal, alleen met een muis.

### Hover, focus en beweging
- Hover-effecten staan alleen binnen `@media (hover: hover) and (pointer: fine)`. Op een
  touchscreen verbergt of verandert hover nooit iets.
- Knoppen, eventkaarten en de winkelwagen krijgen bij hover **en** toetsenbordfocus een zachte
  gloed en tillen een paar pixels op. Bij "minder beweging" blijft alleen de gloed.
- De focusrand is altijd zichtbaar bij toetsenbordgebruik.

### De homepage: alles op één pagina
De meeste bezoekers komen op een telefoon en raakten de weg kwijt in losse pagina's. Daarom staat
alles op de homepage, in deze volgorde (tussen haakjes het id waar het menu naartoe springt):

1. Kop en zoekbalk. Zoeken zonder een suggestie te kiezen filtert de events (`/?q=…#tickets`).
2. Komende events (`#tickets`): horizontaal swipen met CSS scroll-snap. Events met het vinkje
   "Uitgelicht" in de admin staan vooraan, de rest op datum.
3. Aanvragen of verkopen (`#aanvragen`, `#verkopen`): één blok met een schakelaar. De schakelaar
   bestaat uit twee gewone links; de `#` in de URL bepaalt welk formulier je ziet.
4. Waarom Ticketmaatje, hoe het werkt (`#hoe-het-werkt`), FAQ (`#faq`), contact (`#contact`) en
   nieuwsbrief (`#nieuwsbrief`).

- **Menu:** gewone links naar die secties, ook vanaf andere pagina's. Tot 1080 px breed staat het
  achter de **Menu**-knop: een popover van de browser zelf, zonder eigen JavaScript voor openen,
  Escape of een tik ernaast.
- **Oude adressen** (`/tickets`, `/aanvragen`, `/hoe-het-werkt`, `/faq`, `/contact`,
  `/nieuwsbrief`) sturen met een 308 door naar hun sectie; zie `VERHUISD` in
  [`src/hooks.server.js`](src/hooks.server.js). Verander je een id, pas dan ook die lijst en het
  menu aan.
- **Winkelwagen:** alleen een rond oranje icoon met een teller. Schermlezers horen "Winkelwagen,
  2 tickets" (verborgen tekst in de link, geen `aria-label`, zodat het aantal niet wegvalt).

### Vindbaarheid in Google
- **Eigen pagina's** hebben alleen wat los gevonden moet worden: elk event, `/tickets-verkopen` en
  de juridische pagina's. Google ziet een stukje met een `#` niet als aparte pagina. Die pagina's
  staan ook in `/sitemap.xml`.
- **Titel, omschrijving en canonical** zet elke pagina met `src/lib/Seo.svelte`.
- **Gegevens voor Google** (schema.org): bedrijf en site op de homepage; op een eventpagina datum,
  plaats, prijs en of er nog tickets zijn (`InStock` of `SoldOut`).
- **Winkelwagen en bedankpagina** hebben `noindex` en staan daarom juist niet in `robots.txt`:
  Google moet de pagina kunnen openen om dat te zien.

### Eventpagina en badges
- **Bovenaan:** de eventfoto met naam, datum en locatie. Daaronder de eigen beschrijving en
  eventueel de link naar de officiële site.
- **Tickets per dag en soort,** met foto, aantal, prijs en een oranje koopknop. Tickets met
  dezelfde dag, soort en prijs zijn één regel; de knop pakt zelf een vrij ticket uit die groep
  (`voegGroepToeAanWinkelwagen()`).
- **Badges** (alleen uit echte data, berekend in
  [`src/lib/server/events.js`](src/lib/server/events.js)):
  - **"🔥 Nog maar X tickets"** als een event 1 tot en met `NOG_MAAR_VANAF` (3) beschikbare
    tickets heeft.
  - **"Veel gevraagd"** als er in de afgelopen `VEEL_GEVRAAGD_DAGEN` (7) dagen minstens
    `VEEL_GEVRAAGD_AANTAL` (5) tickets van het event zijn verkocht (betaald, niet terugbetaald;
    `verkocht_sinds()` in fase10.sql).
- **Waarom bij ons** (`src/lib/Beloftes.svelte`, ook op de homepage): veilig betalen, tickets per
  mail, geld terug als we niet kunnen leveren (artikel 5 van de voorwaarden), en WhatsApp en KvK
  als die zijn ingevuld.
- **Eventkaarten** (homepage, `src/lib/EventKaart.svelte`):
  - witte kaart met afgeronde hoeken en een subtiele schaduw; de hele kaart is één link;
  - bovenaan de eventfoto uit de admin over de volle breedte (4:3, bijgesneden, met alt-tekst),
    of een kleurverloop met de eventnaam;
  - linksboven een wit datumblokje (ZO / 12 / JUN), in de code een `<time>`; rechtsboven de
    oranje badge "Nog X tickets", alleen bij 3 of minder beschikbaar;
  - daaronder de naam (vet, maximaal 2 regels), de locatie in grijs en "v.a. **€X**";
  - naast elkaar in een strook die je horizontaal swipet, op elk scherm;
  - met een muis: lichte lift en een oranje gloed, en onderin de foto een strook met de eerste
    twee tickettypes en hun prijs. Op touch is die strook er niet.

### Stockfoto's
- **Regels:** alleen rechtenvrije foto's (Unsplash- of Pexels-licentie). Geen festivallogo's,
  posters, foto's van de organisator, herkenbare locaties met branding of herkenbare artiesten.
- **Bestanden en toevoegen:** zie [Afbeeldingen vervangen](#afbeeldingen-vervangen).
- **In gebruik** (alle onder de [Unsplash-licentie](https://unsplash.com/license)):

| Id | Waar | Fotograaf | Bron |
|---|---|---|---|
| `hero-dansen` | Eventfoto (sfeer) | Philipp | [Unsplash](https://unsplash.com/photos/people-dancing-during-sunset-KPkIpGg-GFE) |
| `hero-vrienden` | Eventfoto (sfeer) | Duy Pham | [Unsplash](https://unsplash.com/photos/people-holding-shoulders-sitting-on-wall-Cecb0_8Hx-o) |
| `hero-hartje` | Eventfoto (sfeer) | Anthony DELANOIX | [Unsplash](https://unsplash.com/photos/person-performing-heart-hand-gesture-hzgs56Ze49s) |
| `techno-groen` | Eventfoto (techno) | A J. | [Unsplash](https://unsplash.com/photos/people-dancing-inside-room-with-green-lights-A_0C42zmz1Q) |
| `techno-laser` | Eventfoto (techno) | Aleksandr Popov | [Unsplash](https://unsplash.com/photos/a-group-of-people-standing-around-in-a-room-9vDdkxSCAD4) |
| `techno-rood` | Eventfoto (techno) | Pim Myten | [Unsplash](https://unsplash.com/photos/people-partying-inside-room-m41k1lTzjVM) |
| `festival-handen` | Eventfoto (festival) | Daniela Becerra | [Unsplash](https://unsplash.com/photos/a-group-of-people-raising-their-hands-in-the-air-SvwmxHVO9ko) |
| `festival-zonsondergang` | Eventfoto (festival) | Luca Iaconelli | [Unsplash](https://unsplash.com/photos/silhouette-of-people-raising-their-hands-during-sunset-kvBOc0nxNlk) |
| `festival-kleuren` | Eventfoto (festival) | *nog invullen* | Unsplash (link nog invullen) |
| `festival-confetti` | Eventfoto (festival) | *nog invullen* | Unsplash (link nog invullen) |
| `festival-vuurwerk` | Eventfoto (festival) | *nog invullen* | Unsplash (link nog invullen) |
| `festival-podium` | Eventfoto (festival) | *nog invullen* | Unsplash (link nog invullen) |
| `techno-installatie` | Eventfoto (techno) | Aleksandr Popov | [Unsplash](https://unsplash.com/photos/people-inside-dark-room-with-red-light-endMHm-S3d8) |
| `techno-paars` | Eventfoto (techno) | Hanny Naibaho | [Unsplash](https://unsplash.com/photos/purple-and-red-led-lights-XH2JH5U3fe0) |
| `concert-paars` | Eventfoto (concert) | ActionVance | [Unsplash](https://unsplash.com/photos/crowd-facing-lighted-stage-eXVd7gDPO9A) |
| `concert-oranje` | Eventfoto (concert) | Tijs van Leur | [Unsplash](https://unsplash.com/photos/people-raising-their-hands-on-concert-Qnlp3FCO2vc) |
| `publiek` | Tickettype | ANGIE BAONGOC | [Unsplash](https://unsplash.com/photos/crowd-of-people-watching-a-concert-performance-1QDJuie_azU) |
| `podium` | Tickettype | Elijah Ekdahl | [Unsplash](https://unsplash.com/photos/empty-stage-with-lights-8XxF2kYHIgo) |
| `lounge` | Tickettype | Jazmin Wong | [Unsplash](https://unsplash.com/photos/bar-with-rows-of-liquor-bottles-and-stools-aHDZ3pzo3S0) |

### Pagina's op mobiel en desktop

| Pagina | Mobiel | Desktop |
|---|---|---|
| Header | Logo, Menu-knop, oranje winkelwagen; menu klapt uit onder de header | Logo links, menu en winkelwagen rechts op één regel |
| `/` | Alles onder elkaar; events swipen, waarbij de volgende kaart net in beeld piept | Zelfde volgorde; vier kaarten in beeld, contact en nieuwsbrief naast elkaar |
| `/tickets-verkopen` | Uitleg, formulier als witte kaart, drie stappen | Idem, 640 px breed |
| `/event/[slug]` | Foto met naam en datum, beschrijving, tickets per dag (foto, soort, prijs, brede knop), zekerheden, disclaimer | Tickets links, de vier zekerheden rechts in een vaste kolom |
| `/winkelwagen` | Lijst, totaal, e-mail, één disclaimerregel, brede oranje knop | Idem, smalle kolom |

### Apple Pay
Geen code nodig. We gebruiken de **hosted checkout** van Mollie zonder vaste betaalmethode. Volgens
de [Mollie-docs](https://docs.mollie.com/docs/apple-pay) zet je in het Mollie Dashboard op je
websiteprofiel **Creditcard én Apple Pay** aan. Klanten met een Apple-apparaat waarop Apple Pay is
ingesteld, zien de optie dan vanzelf in de Mollie-checkout.

- **Domeinverificatie** (het bestand `/.well-known/apple-developer-merchantid-domain-association`)
  is alleen nodig bij een eigen Apple Pay-knop ("direct integration"). Bij de hosted checkout
  noemt Mollie dit niet, dus het is niet geregeld.
- **Na het aanzetten:** zet `betaalmethode` in `bedrijfsgegevens.js` op bv. `'iDEAL of Apple Pay'`,
  zodat de teksten op de site kloppen.
- **Niet getest:** de docs zeggen niet of Apple Pay in testmodus verschijnt.

## Kleuren aanpassen

Alle kleuren, het lettertype en de maten van de winkel staan in
[`src/thema.css`](src/thema.css), met zo weinig mogelijk variabelen:

| Variabele | Waarvoor |
|---|---|
| `--kleur-merk` | Diep blauw: koppen, logo, links, gewone knoppen, footer |
| `--kleur-merk-helder` | Lichter blauw: focusranden, iconen, strepen |
| `--kleur-merk-tint` | Heel lichte tint blauw: eventkaarten, blokken, actief menu-item |
| `--kleur-koopknop` | Oranje: **alleen** kopen (In winkelwagen, Afrekenen), de winkelwagen in de header en badges |
| `--kleur-oranje-fel`, `--kleur-geel` | Alleen decoratie (strepen, accenten); nooit achter witte tekst |
| `--kleur-tekst`, `--kleur-tekst-zacht` | Gewone tekst, en uitleg/datums |
| `--kleur-achtergrond`, `--kleur-vlak`, `--kleur-rand` | Achter de pagina, kaarten/header, lijnen |
| `--kleur-goed`, `--kleur-let-op`, `--kleur-fout` | Bevestigingen, waarschuwingen/disclaimer, fouten |
| `--lettertype` | Lettertype (nu het standaardlettertype van het apparaat) |
| `--afronding`, `--ruimte`, `--paginabreedte` | Hoekafronding, basisafstand, maximale breedte |

- **Afgeleide tinten worden berekend.** Lichtere en donkerdere tinten (hero, footer, hover, de rand
  van invoervelden) volgen automatisch uit deze kleuren, met `color-mix()` in `app.css`.
- **Admin:** heeft eigen, vaste kleuren in `src/routes/admin/admin.css` en verandert niet mee.
- **WhatsApp-groen** staat bewust vast in `app.css`; dat is hun herkenbare merkkleur.
- **Kleurverloop per event:** wordt berekend uit de naam van het event (`src/lib/eventkleur.js`),
  donker genoeg voor witte tekst bij elke tint.

- **Logo, strepen, favicon en mail volgen mee.** Het logo gebruikt de variabelen; de strepen staan op het deelplaatje.
  Na een kleurwijziging draai je `node scripts/maak-afbeeldingen.mjs logo` voor favicon,
  deelplaatje en mail-logo; de mailkleuren staan vast bovenin `src/lib/server/mail.js`.
- **Tekstkleuren:** koppen en merkelementen in `--kleur-merk`, lopende tekst en eventnamen in
  `--kleur-tekst` (bijna zwart), secundaire info in `--kleur-tekst-zacht`. Eventnamen zijn geen
  blauwe tekstlinks maar kaarten.

### Waarom deze kleuren
- **Diep navy (`#1b2a6b`) als hoofdkleur.** Blauwtinten worden geassocieerd met betrouwbaarheid
  en zijn gangbaar bij betaal- en ticketdiensten. Het logo is lijnwerk in één kleur; het neemt
  deze navy aan. Wit erop: 13,2:1.
- **Oranje (`#c2410c`) voor kopen en badges.** Eén warme kleur die je blik naar de koopknop
  trekt, juist omdat de rest van de site koel is. Wit erop: 5,2:1.
- **Fel oranje en warm geel** alleen in de strepen en kleine accenten.
- **Koele, lichtgrijze achtergrond** met witte kaarten: rustig en "zakelijk", en de kaarten
  springen eruit.
- **Systeemlettertype:** laadt direct (belangrijk op mobiel, waar de meeste bezoekers vandaan
  komen) en neemt niets over van andere platforms.

### Contrast controleren na een wijziging
Alle combinaties van tekst en achtergrond voldoen nu aan WCAG AA (≥ 4,5:1 voor tekst, ≥ 3:1 voor
randen van invoervelden en focusranden). De krapste:

| Combinatie | Contrast |
|---|---|
| Witte tekst op de lichtste event-tint (geel) | 4,72:1 |
| Groene tekst op lichtgroen (bevestiging) | 4,67:1 |
| Oranje tekst op de achtergrond ("Bekijk tickets →") | 4,83:1 |
| Witte tekst op de koopknop | 5,18:1 |
| Grijze tekst op de lichtblauwe blokken | 5,89:1 |

Verander je een kleur, controleer dan met een contrastchecker (bv. de WebAIM Contrast Checker) of
tekst op die kleur nog minstens 4,5:1 haalt. Let vooral op wit op `--kleur-koopknop` en op
`--kleur-merk`.

## Aanvragen
- **Formulier:** Aanvragen op de homepage (`#aanvragen`) vraagt het event, het aantal (1–20), het e-mailadres en eventueel een
  telefoonnummer.
- **Eventveld met suggesties:** typ en kies uit de komende events (pijltjes, Enter, Escape; een
  toegankelijke combobox). Kies je een event, dan vult de site de datum zelf in en verschijnen
  **dag** en **soort** als keuzelijsten (uit de tickets van dat event, ook uitverkochte). Staat het
  event er niet tussen, dan typ je de naam zelf en vul je een datum in (niet in het verleden).
  Opgeslagen wordt `event_id` (gekozen) of alleen de getypte naam. Zonder JavaScript is het een
  gewoon tekstveld.
- **Opslaan en mailen:** de aanvraag komt in de tabel `aanvragen`, en er gaat een mail naar
  `email` uit [`bedrijfsgegevens.js`](src/lib/bedrijfsgegevens.js). Met **Beantwoorden** mail je direct de aanvrager. Mislukt die mail, dan
  staat de aanvraag toch in `/admin` (`[mail] MISLUKT` in de log).
- **In `/admin`:** de sectie "Aanvragen" toont de nieuwe aanvragen eerst, met een knop
  **Afgehandeld**.
- **Spam:** een honeypot, een onzichtbaar veld dat bots invullen. Dan doet de site alsof het gelukt
  is, maar slaat niets op.

## Nieuwsbrief
- **Aanmelden:** onderaan de homepage (`#nieuwsbrief`) met e-mail (verplicht) en telefoon (optioneel), plus twee aparte
  vinkjes: per e-mail en per WhatsApp/sms. Per kanaal wordt het tijdstip van toestemming
  opgeslagen.
- **Double opt-in:** er gaat een mail met een bevestiglink (7 dagen geldig) en een uitschrijflink.
  Pas na bevestigen is iemand actief.
- **Links zonder inloggen**, maar het openen van een link verandert nog niets. De pagina toont eerst
  een knop. Spamscanners van mailprogramma's openen links automatisch, en anders zouden die mensen
  ongevraagd aanmelden of uitschrijven.
- **Geen informatielek:** de bezoeker ziet altijd "check je mail", ook als het adres al op de lijst
  staat.
- **Geen mailbommen:** hooguit één bevestigingsmail per adres per 10 minuten.
- **In `/admin`:** het aantal actieve aanmeldingen, per kanaal, en hoeveel er nog wachten op
  bevestiging.

### Nieuwsbriefpopup
- **Wanneer:** na 8 seconden of na 50% scrollen, wat het eerst gebeurt. Nooit direct bij openen.
- **Hoe vaak:** na sluiten 30 dagen niet meer; na aanmelden (in de popup of op de homepage)
  niet meer op dat apparaat. Dat staat in `localStorage` van de bezoeker; is dat geblokkeerd, dan
  verschijnt de popup voor de zekerheid niet. Instellen in
  [`src/lib/NieuwsbriefPopup.svelte`](src/lib/NieuwsbriefPopup.svelte) (`NA_SECONDEN`,
  `NA_SCROLLEN`) en [`src/lib/nieuwsbriefPopup.js`](src/lib/nieuwsbriefPopup.js)
  (`NIET_TONEN_DAGEN`).
- **Niet op:** eventpagina's, `/winkelwagen` (de checkout), `/bedankt`, `/nieuwsbrief/…` en de admin.
  Ook niet terwijl iemand een formulier invult.
- **Vorm:** op een computer een venster in het midden; op een telefoon een paneel onderaan van
  maximaal een half scherm (de inhoud scrolt). Een native `<dialog>`: de pagina erachter is
  onbereikbaar, dus de focus blijft in de popup. Sluiten met de sluitknop, Escape of een klik
  ernaast; daarna gaat de focus terug.
- **Formulier:** hetzelfde als op de homepage ([`NieuwsbriefFormulier.svelte`](src/lib/NieuwsbriefFormulier.svelte)):
  losse vinkjes per kanaal, honeypot en double opt-in. Het telefoonveld verschijnt pas als je
  WhatsApp/sms aanvinkt.

Actieve aanmeldingen opzoeken:
```sql
select email, telefoon, toestemming_mail_op, toestemming_whatsapp_op, bevestigd_op
from nieuwsbrief
where bevestigd_op is not null and uitgeschreven_op is null
order by bevestigd_op desc;
```

## WhatsApp-knop
- **Wanneer hij verschijnt:** zodra `whatsappNummer` in
  [`bedrijfsgegevens.js`](src/lib/bedrijfsgegevens.js) is ingevuld, staat de ronde knop rechtsonder
  op elke winkelpagina, niet in de admin. Hij opent WhatsApp met het bericht "Hoi, ik heb een vraag
  over".
- **Niet over de afrekenknop:** op `/winkelwagen` staat op een telefoon geen zwevende knop, maar een
  gewone link onder **Afrekenen**. Op andere pagina's is er onderaan extra ruimte, zodat de knop
  nooit het laatste element bedekt.
- **Het logo** is het officiële WhatsApp-icoon, ongewijzigd. Meta staat toe dat je het gebruikt om
  naar een WhatsApp-gesprek te linken.

## Bezoekersstatistieken (Vercel Web Analytics)
- **Waar:** alleen in de winkel. De shop-layout roept `startAnalytics()` aan
  ([`src/lib/analytics.js`](src/lib/analytics.js)); de admin gebruikt die layout niet en heeft dus
  geen script. Navigaties binnen de site tellen ook mee.
- **Zonder cookies.** Vóór het versturen haalt `beforeSend` er de gevoelige delen uit:
  - `/admin` wordt nooit verstuurd;
  - de `token` in nieuwsbrieflinks gaat eraf (andere parameters, zoals `utm_source`, blijven);
  - `/bedankt/<order-id>` wordt `/bedankt/[order]`.
- **In dev** wordt er niets verstuurd; het script logt alleen in de browserconsole
  (`[Vercel Web Analytics] [view] …`). Zo kun je zien welke URL er gemeld zou worden.
- **Cijfers bekijken:** in het Vercel-dashboard, project → **Analytics**. Web Analytics moet daar
  aan staan (dat is zo). Het kan een paar minuten duren voor bezoeken zichtbaar zijn.
- **SvelteKit 3.** `@vercel/analytics` noemt officieel alleen SvelteKit 1 en 2. Daarom:
  - gebruiken we de framework-onafhankelijke `inject()` en niet de `sveltekit`-subexport;
  - staat in `.npmrc` `legacy-peer-deps=true`. Zonder die regel weigert `npm install` (ook bij
    Vercel tijdens de deploy). Nadeel: npm waarschuwt bij geen enkel pakket meer voor
    peer-conflicten. Haal de regel weg zodra `@vercel/analytics` SvelteKit 3 ondersteunt.

## Ordernummer
- **Twee nummers per order:**
  - `orders.id` is het interne uuid, ook in de URL van `/bedankt/…`;
  - `orders.ordernummer` is het leesbare nummer, bijvoorbeeld `TM-7K3Q9X`. Dat zien klant en
    admin: in de mails, op `/bedankt`, in `/admin`, in het mailto-onderwerp en als omschrijving bij
    Mollie (en dus op het bankafschrift).
- **Formaat:** `TM-` plus 6 tekens uit `23456789ABCDEFGHJKMNPQRSTUVWXYZ`. Er komen geen verwarrende
  tekens in voor (geen 0/O, 1/I/L), en er zijn ruim 887 miljoen combinaties.
- **Willekeurig, niet oplopend:** zo kan niemand afleiden hoeveel orders er zijn.
- **Aanmaken:** `reserveer_tickets()` (fase8.sql) maakt het nummer bij een nieuwe order aan.
  Botst het met een bestaand nummer, dan probeert hij het opnieuw. De kolom heeft ook een
  standaardwaarde, dus elke order krijgt er altijd een.
- **Je kunt er geen order mee openen.** Een kort nummer is te raden; daarom blijft de URL van
  `/bedankt` het uuid, en `/bedankt/TM-…` geeft een 404.

## Handige SQL

Plak deze in de Supabase **SQL Editor** en vervang wat tussen `< >` staat. Het `<order-id>` is
het uuid. Dat vind je bij een ordernummer met:

```sql
select id from orders where ordernummer = 'TM-XXXXXX';
```

**Laatste orders met hun tickets** (om order-id's en statussen op te zoeken):

```sql
select o.aangemaakt_op, o.ordernummer, o.id, o.status, o.bedrag_cent, o.mollie_payment_id, o.mollie_refund_id,
       t.type, t.status as ticket_status, t.order_id = o.id as ticket_hoort_bij_order
from orders o
join order_tickets ot on ot.order_id = o.id
join tickets t on t.id = ot.ticket_id
order by o.aangemaakt_op desc
limit 30;
```

**Een order alsnog op `terugbetaald` zetten**, bijvoorbeeld als je in het Mollie Dashboard hebt
terugbetaald, of als de app meldde "Mollie wel, database niet". Dit doet precies wat de admin na
een geslaagde refund doet, inclusief de tickets:

```sql
-- reden: 'koper_zag_af' (tickets weer te koop) of 'niet_verkregen' (tickets vervallen)
select verwerk_refund('<order-id>', '<re_… refund-id uit Mollie>', 'koper_zag_af');
```

Het resultaat moet `{"resultaat": "terugbetaald", ...}` zijn. Krijg je `niet_toegestaan`, dan staat
de order niet op `betaald` of `geleverd`, of heeft hij al een refund-id.

**"Geleverd" ongedaan maken:**

```sql
update orders set status = 'betaald', geleverd_op = null
where id = '<order-id>' and status = 'geleverd';
```

**Alle tickets weer vrijgeven (alleen in een testomgeving!):**

```sql
update tickets set status = 'beschikbaar', gereserveerd_tot = null, order_id = null
where status <> 'beschikbaar';
```

## Mollie: test of live

De modus volgt uit de key in `MOLLIE_API_KEY`: `test_…` = testbetalingen, `live_…` = echte
betalingen.

| Omgeving | Toegestaan | Waarom |
|---|---|---|
| Lokaal (`npm run dev`) | Alleen `test_…` | Je ontwikkelt; nooit per ongeluk echt geld |
| Vercel **Preview** | Alleen `test_…` | Previews zijn om te testen |
| Vercel **Production** | `test_…` of `live_…` | Hier ga je live |

- **Controle:** [`src/env.js`](src/env.js) weigert een live-key als `VERCEL_ENV` niet
  `production` is (die variabele zet Vercel zelf). Omdat de key tijdens de build wordt
  ingebakken, mislukt dan de build met een duidelijke melding. Lokaal start de dev-server niet.
- **In de serverlog** staat bij elke start van de server welke modus actief is:
  `[mollie] Testmodus actief …` of `[mollie] LET OP: LIVE-modus actief …` (op Vercel: Logs).
- **In `/admin`** staat bovenaan elke pagina een balk: geel **TEST** of rood **LIVE**.

### Overstappen naar live
1. **Mollie:** zorg dat je account en websiteprofiel zijn goedgekeurd en dat de betaalmethoden
   (iDEAL, eventueel Apple Pay) in de **live**-modus aanstaan (Mollie Dashboard, schakelaar
   Test/Live bovenaan).
2. **Live-key kopiëren:** Mollie Dashboard → Developers → API keys → **Live** API key (`live_…`).
3. **Vercel:** project → Settings → Environment Variables → `MOLLIE_API_KEY`:
   - bewerk de waarde voor **Production** en zet daar de live-key;
   - laat **Preview** (en eventueel Development) op de **test**-key staan. Zet de live-key nooit
     bij Preview: dan mislukt elke preview-build.
4. **Opnieuw deployen** naar Production (`npx vercel deploy --prod --yes`); de key wordt tijdens
   de build ingebakken.
5. **Controleren:** `/admin` toont rood **LIVE**, en de Vercel-log meldt `LIVE-modus actief`.
   Doe één kleine echte bestelling en betaal die daarna terug vanuit `/admin`.

### Terug naar test
Zet bij **Production** weer de `test_…`-key en deploy opnieuw. `/admin` toont dan geel **TEST**.

### Goed om te weten
- **Test- en live-betalingen zijn gescheiden.** Een order die in testmodus is aangemaakt, kun je in
  live-modus niet ophalen of terugbetalen (en andersom). Wissel dus niet terwijl er nog open
  betalingen of refunds lopen.
- **Eén database.** Lokaal, Preview en Production delen dezelfde Supabase-database (zie
  [Wat er nog NIET werkt](#wat-er-nog-niet-werkt)). Testorders en echte orders komen dus in
  dezelfde tabellen. Voor echt live: maak een apart Supabase-project voor Production.

## Deployen naar Vercel

De app gebruikt `@sveltejs/adapter-vercel`. Er is geen tunnel meer nodig: Mollie praat direct met
je Vercel-URL.

### Eenmalig: project aanmaken
1. Log in met de Vercel-CLI (dit opent je browser):
   ```bash
   npx vercel login
   ```
2. Koppel deze map aan een nieuw Vercel-project. Kies je eigen account als scope en accepteer de
   voorgestelde instellingen; Vercel herkent SvelteKit zelf.
   ```bash
   npx vercel link
   ```

Je productie-URL hoef je vooraf niet te weten. Vercel geeft hem tijdens de build mee
(`VERCEL_PROJECT_PRODUCTION_URL`), en de app gebruikt die als `PUBLIC_BASE_URL` leeg is (zie
[`src/lib/server/base-url.js`](src/lib/server/base-url.js)). Na de eerste deploy staat hij in het
dashboard onder project → **Settings → Domains**. Als `<projectnaam>.vercel.app` al bezet is, krijg
je een variant met een achtervoegsel.

### Environment variables in Vercel
In het dashboard: project → **Settings → Environment Variables**. Voeg elke variabele toe en vink
**Production** en **Preview** aan.

| Variabele | Waarde op Vercel | Anders dan lokaal? |
|---|---|---|
| `SUPABASE_URL` | Zelfde als lokaal | Nee |
| `SUPABASE_SECRET_KEY` | Zelfde als lokaal | Nee |
| `MOLLIE_API_KEY` | **Preview:** de test-key (`test_…`). **Production:** test-key, of de live-key (`live_…`) als je live gaat | Lokaal altijd test. Zie [Mollie: test of live](#mollie-test-of-live) |
| `PUBLIC_BASE_URL` | **Niet invullen.** De app gebruikt dan de productie-URL die Vercel meegeeft. Alleen invullen als je iets anders wilt, bv. later een eigen domein (`https://…`, zonder `/` aan het eind) | **Ja**: lokaal is dit je tunnel |
| `ADMIN_PASSWORD` | Een **nieuw**, lang wachtwoord | **Ja**: de admin staat nu echt online |
| `ADMIN_SECRET` | Een **nieuwe** waarde, gegenereerd met het commando bij [Admin](#admin) | **Ja**: gebruik nooit je lokale secret in productie, dan geldt een lokale cookie daar ook |
| `RESEND_API_KEY` | Je Resend-key (`re_…`) | Mag dezelfde zijn. Netter is een aparte key per omgeving, dan kun je er één intrekken |
| `MAIL_VAN` | Afzender op je geverifieerde domein; zolang dat er niet is `onboarding@resend.dev` | Meestal niet |

Let op:
- **Alle variabelen worden tijdens de build ingebakken.** Na het toevoegen of wijzigen moet je
  **opnieuw deployen**. Ontbreekt er een of klopt hij niet, dan mislukt de build met een duidelijke
  melding (`env_invalid`).
- **Vul je `PUBLIC_BASE_URL` toch in, gebruik dan de productie-URL en nooit een preview-URL.**
  Vercel beschermt preview-deploys standaard met een login (Settings → Deployment Protection).
  Mollie's webhook krijgt dan een 401.
- **Vul echte waarden in, geen voorbeelden.** `SUPABASE_URL` is bijvoorbeeld
  `https://<jouw-project-ref>.supabase.co`. Een voorbeeld met `…` erin laat de build mislukken met
  "Invalid supabaseUrl".
- **Lokaal en Vercel gebruiken dezelfde Supabase-database.** Testorders van beide komen in één
  admin terecht.

### Deployen
```bash
npx vercel deploy --prod
```
- **Waar gebouwd wordt:** de build draait bij Vercel (Linux).
- **Wat niet wordt meegestuurd:** `.vercelignore` zorgt dat je lokale `.env` niet wordt geüpload.
- **Logs:** de server-logs (`[webhook]`, `[refund]`, `[csrf]`) vind je in het dashboard onder
  project → **Logs**, of in de terminal:
  ```bash
  npx vercel logs --since 30m
  ```
- **Welke URL is publiek?** Alleen de productie-URL (bv. `https://ticket-site-gamma.vercel.app`).
  De URL per deploy (`ticket-site-<code>-<team>.vercel.app`) zit achter Vercel's login; die is
  niet voor klanten en niet voor Mollie.

> **Windows:** `npm run build` stopt lokaal aan het eind met
> `EPERM: operation not permitted, symlink …`. Dat is de Vercel-adapter die symlinks maakt, wat
> Windows alleen toestaat met *Ontwikkelaarsmodus* aan. De app zelf is dan wél gebouwd en
> `npm run preview` werkt. Bij `vercel deploy` speelt dit niet.

### Checklist na de deploy
Loop dit af op je productie-URL.

1. **Betaling.** Zet een ticket in je winkelwagen, reken af, kies iDEAL → een bank → **paid** →
   Ga verder.
   - ✅ Je komt op "Bedankt voor je bestelling!".
   - ✅ In `/admin` staat de order onder "Te leveren".
2. **Betaling met gesloten tabblad** (bewijst dat de webhook werkt, en dus dat de CSRF-fix klopt).
   Doe hetzelfde, maar **sluit het tabblad ongeveer een seconde** nadat je op Mollie's testpagina
   "paid" → Ga verder hebt geklikt, vóór de bedankpagina verschijnt.
   - **Niet té snel sluiten.** Sluit je meteen bij de klik, dan komt "paid" niet bij Mollie aan
     en blijft de betaling gewoon `open`. Dat zegt dan niets over de webhook.
   - ✅ Na een paar seconden staat de order in `/admin` toch onder "Te leveren".
   - Wil je zeker weten dat de bedankpagina niet meetelde? In de Vercel-logs staat dan wel
     `POST /api/webhook … order op betaald`, maar geen `GET /bedankt/<order-id>` voor die order.
   - ❌ Blijft hij `open` (onder "Openstaand" na 30 minuten)? Kijk in de Vercel-logs naar
     `[csrf] geweigerd: POST /api/webhook` (dan klopt de uitzondering niet) of `[webhook] RETRY`.
3. **Admin-login** (bewijst dat de CSRF-bescherming nog aan staat voor normale formulieren). Log in
   op `/admin` met je nieuwe wachtwoord.
   - ✅ Inloggen werkt.
   - Extra, als je wilt: dit commando moet `403` geven.
     ```bash
     curl -s -o /dev/null -w "%{http_code}\n" -H "Origin: https://evil.example" -d wachtwoord=x https://<jouw-url>/admin/login
     ```
4. **Refund.** Betaal de order uit stap 1 terug in `/admin` (Terugbetalen → reden → bevestigen).
   - ✅ De order staat onder "Terugbetaald".
   - **In testmodus stuurt Mollie zelf geen refund-webhook.** Een test-refund blijft op `pending`
     staan, en Mollie meldt zich pas als de status verandert (getest: 8 minuten lang niets). Stuur
     de webhook daarom zelf, precies zoals Mollie dat doet. Het payment-id (`tr_…`) vind je in het
     Mollie Dashboard of met de eerste query in [Handige SQL](#handige-sql).
     ```bash
     curl -X POST -d "id=tr_…" https://<jouw-url>/api/webhook
     ```
     - ✅ Antwoord `OK`. In de Vercel-logs staat `[webhook] … order is terugbetaald, niets gedaan`,
       en de order staat nog steeds onder "Terugbetaald".
   - In live-modus komt de refund-webhook vanzelf zodra Mollie de refund uitbetaalt.

## Wat er nog NIET werkt

**Moet opgelost zijn vóór live gaan:**
- **Live gaan** kan nu: een live-key werkt in Production (zie [Mollie: test of live](#mollie-test-of-live)).
  Doe dat pas als de punten hieronder zijn opgelost.
- **Verplichte pagina's zijn nog concept.** `/voorwaarden`, `/privacy` en `/retour`
  staan vol placeholders. Vul ze in en laat ze nakijken vóór Mollie je site beoordeelt (zie
  [Alle placeholders](#alle-placeholders)).
- **Echte klanten krijgen nog geen bevestigingsmail** zolang je domein niet bij Resend
  geverifieerd is. Met `onboarding@resend.dev` gaat mail alleen naar je eigen Resend-adres en naar
  testadressen.
- **Eén database voor alles.** Lokaal, preview en productie delen dezelfde Supabase-database.
  Maak voor echt live een apart Supabase-project.
- **Preview-deploys gebruiken de productie-URL** voor Mollie's redirect en webhook. Een betaling
  op een preview-deploy komt dus terug op productie.
- **Geen echte rate limiting op de admin-login.** Alleen de vertraging van 1 seconde per fout
  wachtwoord, en meerdere pogingen tegelijk worden niet tegengehouden. Het wachtwoord moet dus
  lang en uniek zijn. Voor productie hoort er rate limiting per IP bij, bijvoorbeeld een
  rate-limit-regel op `/admin/login` in Vercel's Firewall.

**Fase 10:**
- **Volledige tekst over ongeldig verklaarde tickets** ontbreekt nog: artikel 6 van
  `/voorwaarden` heeft een placeholder voor de gevolgen. De FAQ verwijst ernaar.
- **"Veel gevraagd"** verschijnt pas als er echte verkopen zijn; met de huidige (lege) orders nooit.
- **Foto's per categorie:** 2 à 3 per soort event. Krijgen meerdere events dezelfde foto, voeg dan
  foto's toe (zie [Stockfoto's](#stockfotos)).
- **Niet getest op een echte iPhone of in Safari;** wel in Chromium op 375 px en op desktop.
- **Apple Pay** is niet getest (zie [Apple Pay](#apple-pay)).

**One-page:**
- **Wisselen tussen aanvragen en verkopen** heeft JavaScript nodig. Zonder JavaScript zie je
  alleen Aanvragen; verkopen kan dan via `/tickets-verkopen` (link onderaan elke pagina).
- **Niet getest op een echte iPhone of in Safari;** wel in Chromium op 320, 375, 768 en 1280 px.

**Fase 11:**
- **Trustpilot staat nog uit:** `trustpilotUrl`, business unit id en template id zijn leeg. De
  widget is niet getest met een echt Trustpilot-account.
- **"Al aangemeld" voor de popup** weet alleen de browser waarin je je aanmeldde. Op een ander
  apparaat (of na het wissen van sitegegevens) kan de popup weer verschijnen.
- **Geleverd-mail** gaat via Resend: met `onboarding@resend.dev` alleen naar je eigen adres en
  testadressen, net als de bevestigingsmail.

**Handmatig of nog niet gebouwd:**
- **Levering.** De bevestigingsmail gaat automatisch, maar de tickets zelf niet. Die mail je zelf
  (de "tweede mail"), en daarna zet je de order in de werklijst op **Geleverd**.
- **Geen andere mails.** Er gaat geen mail bij een mislukte betaling of een refund.
- **Nieuwsbrieven versturen** kan nog niet; alleen aanmelden, bevestigen en uitschrijven.
- **Telefoonnummer niet geverifieerd.** De double opt-in bewijst alleen dat het e-mailadres van de
  aanmelder is, niet het telefoonnummer. Wie WhatsApp/sms aanvinkt, kan dus andermans nummer
  invullen. Verifieer het nummer voordat je er berichten naar stuurt.
- **Voorkeuren wijzigen** kan niet: een actieve aanmelder die zich opnieuw aanmeldt (bv. om WhatsApp
  toe te voegen), verandert niets. Uitschrijven en opnieuw aanmelden werkt wel.
- **Spambescherming is basaal.** Alleen een honeypot; slimmere bots komen erdoorheen. Echte rate
  limiting per IP (bv. in Vercel's Firewall) is er nog niet.
- **Aanvragen beantwoorden** gaat via je mail; in de admin kun je ze alleen op "Afgehandeld" zetten.
- **Mail mislukt en niemand kijkt.** Mislukt de bevestigingsmail, dan zie je dat alleen in `/admin`
  ("Geen bevestiging verstuurd") en in de log. Je krijgt er geen melding van.
- **"Geleverd" is niet ongedaan te maken** in de admin. Per ongeluk getikt? Zet hem terug met de
  query in [Handige SQL](#handige-sql).
- **Alleen volledige refunds** vanuit de admin, geen deelbedragen. Ook bij een order waarvan een
  ticket niet leverbaar was, betaal je dus alles terug.
- **Refunds buiten de app om worden niet gezien.** Betaal je terug in het Mollie Dashboard, dan
  blijft de order in de app `betaald` of `geleverd`. Een refund-webhook verandert niets. Zet de
  order dan op `terugbetaald` met `verwerk_refund()` (zie [Handige SQL](#handige-sql)).
- **Een refund in de wachtrij (`queued`) kun je niet annuleren** vanuit de app; dat kan in het
  Mollie Dashboard.
- **Mislukte refund.** Wordt een refund later `failed` of `canceled`, dan staat de order in de app
  wél op `terugbetaald`. Je ziet het rood in de sectie "Terugbetaald", maar herstellen gaat met
  de hand (opnieuw terugbetalen in het Mollie Dashboard).
- **Mollie wel, database niet.** Gaat het bijwerken van de database mis nádat Mollie de refund
  heeft geaccepteerd, dan zie je een rode melding met het refund-id, en de server logt
  `[refund] LET OP`. Zet de order dan op `terugbetaald` met het refund-id uit die melding (zie
  [Handige SQL](#handige-sql)).
  Opnieuw klikken geeft dankzij de idempotency key geen tweede refund.
- **Chargebacks** (een koper die via de bank terugboekt) worden niet verwerkt.
- **Admin met één wachtwoord.** Er zijn geen individuele accounts en er wordt niet gelogd wie wat
  deed.
  - Een gestolen cookie blijft tot 7 dagen geldig, tenzij je `ADMIN_SECRET` wijzigt.
  - Door `sameSite=strict` moet je opnieuw inloggen als je via een link uit een andere app (bv.
    je mail) op `/admin` binnenkomt.
- **De werklijst ververst niet vanzelf.** Herlaad de pagina om nieuwe betalingen te zien.
- **Betaald, maar ticket weg.** Komt `paid` binnen nadat de reservering verlopen is én een ticket
  intussen aan iemand anders is gegeven, dan:
  - wordt de order toch `betaald` (het geld is binnen);
  - logt de server `[webhook] LET OP … Handmatig terugbetalen!`;
  - toont de bedankpagina dat niet alle tickets beschikbaar waren.

  Vanuit de admin kun je alleen de hele order terugbetalen. Alleen het ontbrekende deel
  terugbetalen doe je met de hand in het Mollie Dashboard.
- **Afhaken bij Mollie toont lang "verwerken".** Klikt een klant op Mollie's betaalpagina terug
  naar de webshop of kiest die geen methode, dan blijft de betaling `open` (zie
  [Testbetalingen](#testbetalingen-doen)). De bedankpagina toont dan "We verwerken je betaling…"
  tot de reservering na 20 minuten verloopt; daarna toont hij "Betaling niet gelukt".
  - Verbetering voor later: een aparte `cancelUrl` bij het aanmaken van de betaling, met een
    eigen pagina die de reservering direct vrijgeeft.
- **Lege winkelwagen na een mislukte betaling.** De winkelwagen wordt bij het afrekenen geleegd.
  Annuleer je bij Mollie, dan zijn de tickets wel weer vrij, maar moet je ze opnieuw in je
  winkelwagen zetten.
- **Opruimen zonder cron.** Verlopen reserveringen worden alleen opgeruimd als iemand een
  pagina bezoekt (zie hierboven).
- **Geen beheer van events en tickets.** Toevoegen en wijzigen doe je via Supabase; de admin kan
  alleen leveren en de voorraad tonen.
- **Geen klantaccounts en geen automatische tests.**
- **Hover-preload.** SvelteKit laadt de gegevens van een link al zodra je eroverheen hovert
  (`data-sveltekit-preload-data="hover"` in `src/app.html`). Wie binnen een paar seconden daarna
  klikt, ziet iets eerder opgehaalde gegevens. Bij afrekenen wordt altijd opnieuw gecontroleerd.
- **Verlopen events** verdwijnen van de homepage, maar hun eventpagina blijft bereikbaar.
