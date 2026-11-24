# Ticketdoorverkoop

Prototype van een site voor doorverkoop van tickets.

- **Fase 1:** events en tickets tonen, winkelwagen.
- **Fase 2:** afrekenen via Mollie, **alleen in testmodus**.
- **Fase 3:** admin met werklijst ("te leveren") en voorraad, achter een wachtwoord.
- **Fase 4:** volledige refunds vanuit de admin, via Mollie.
- **Fase 5:** productieklaar: eigen CSRF-check met uitzondering voor de webhook, webhook-retries,
  deploy naar Vercel. Mollie blijft in testmodus.

Stack: SvelteKit 3 (JavaScript), Supabase, Mollie, plain CSS, Vercel.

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

   Fase 2 tot en met 4 kun je veilig vaker uitvoeren. Voer je `fase2.sql` opnieuw uit, voer dan
   daarna ook `fase3.sql` weer uit.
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

## Omgevingsvariabelen (`.env`)

| Variabele             | Waar te vinden                                                        | Waarvoor                                     |
| --------------------- | --------------------------------------------------------------------- | -------------------------------------------- |
| `SUPABASE_URL`        | Supabase → Project Settings → API → Project URL (**zonder** `/rest/v1`) | Adres van je database (heette vroeger `PUBLIC_SUPABASE_URL`) |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → Secret key (`sb_secret_…`)   | Server-side toegang tot de database          |
| `MOLLIE_API_KEY`      | Mollie Dashboard → Developers → API keys → **Test** API key (`test_…`) | Betalingen aanmaken en ophalen               |
| `PUBLIC_BASE_URL`     | Lokaal: de URL die cloudflared je geeft. Op Vercel: leeg laten (zie [Deployen](#deployen-naar-vercel)) | Redirect na betalen en webhook-adres     |
| `ADMIN_PASSWORD`      | Zelf verzinnen, minimaal 12 tekens                                    | Inloggen op `/admin`                         |
| `ADMIN_SECRET`        | Zelf genereren, minimaal 32 tekens (zie [Admin](#admin))              | Ondertekenen van de admin-cookie             |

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
src/env.js                          Declaratie (en controle) van de omgevingsvariabelen
src/hooks.server.js                 CSRF-check; beschermt /admin; leest en valideert de winkelwagen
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
src/lib/format.js                   formatEuro, formatDatum, formatDuur, formatKortDatum

src/routes/+layout.svelte           Root: alleen CSS en favicon
src/routes/(shop)/                  De winkel; "(shop)" telt niet mee in de URL
  +layout.*                           header met winkelwagenteller, disclaimer
  +page.*                             /                  overzicht ("vanaf"-prijs)
  event/[slug]/+page.*                /event/[slug]      tickets + action "toevoegen"
  winkelwagen/+page.*                 /winkelwagen       actions "verwijderen" en "afrekenen"
  bedankt/[orderId]/+page.*           /bedankt/[id]      status van de bestelling
src/routes/admin/                   De admin, met eigen layout (admin.css)
  login/+page.*                       /admin/login       inloggen
  uitloggen/+server.js                POST /admin/uitloggen
  +page.*                             /admin             werklijst + actions "geleverd", "terugbetalen"
  voorraad/+page.*                    /admin/voorraad    alle tickets met marge
src/routes/api/webhook/+server.js   POST /api/webhook    webhook van Mollie
scripts/maak-testbetaling.cjs       Testhulpje: order + iDEAL-testbetaling (zie Testbetalingen)
vite.config.js                      SvelteKit-config: adapter-vercel, ingebouwde CSRF-check uit
.vercelignore                       Houdt .env buiten een Vercel-deploy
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
- **Inkoopprijs:** komt alleen op deze pagina voor, achter de login.

## Handige SQL

Plak deze in de Supabase **SQL Editor** en vervang wat tussen `< >` staat. De volledige order-id
(niet de verkorte uit de admin) vind je met de eerste query.

**Laatste orders met hun tickets** (om order-id's en statussen op te zoeken):

```sql
select o.aangemaakt_op, o.id, o.status, o.bedrag_cent, o.mollie_payment_id, o.mollie_refund_id,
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
| `MOLLIE_API_KEY` | Zelfde **test**-key (`test_…`) | **Nee.** We blijven in testmodus; de live-key komt later |
| `PUBLIC_BASE_URL` | **Niet invullen.** De app gebruikt dan de productie-URL die Vercel meegeeft. Alleen invullen als je iets anders wilt, bv. later een eigen domein (`https://…`, zonder `/` aan het eind) | **Ja**: lokaal is dit je tunnel |
| `ADMIN_PASSWORD` | Een **nieuw**, lang wachtwoord | **Ja**: de admin staat nu echt online |
| `ADMIN_SECRET` | Een **nieuwe** waarde, gegenereerd met het commando bij [Admin](#admin) | **Ja**: gebruik nooit je lokale secret in productie, dan geldt een lokale cookie daar ook |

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
- **Alleen testmodus.** Een live-key wordt bewust geweigerd. Voor live: haal de `test_`-controle
  uit `src/env.js`, zet de live-key in Vercel en loop de checklist opnieuw af.
- **Eén database voor alles.** Lokaal, preview en productie delen dezelfde Supabase-database.
  Maak voor echt live een apart Supabase-project.
- **Preview-deploys gebruiken de productie-URL** voor Mollie's redirect en webhook. Een betaling
  op een preview-deploy komt dus terug op productie.
- **Geen echte rate limiting op de admin-login.** Alleen de vertraging van 1 seconde per fout
  wachtwoord, en meerdere pogingen tegelijk worden niet tegengehouden. Het wachtwoord moet dus
  lang en uniek zijn. Voor productie hoort er rate limiting per IP bij, bijvoorbeeld een
  rate-limit-regel op `/admin/login` in Vercel's Firewall.

**Handmatig of nog niet gebouwd:**
- **Levering.** Tickets worden niet automatisch gemaild. Je mailt ze zelf en zet de order dan in
  de werklijst op **Geleverd**.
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
