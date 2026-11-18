# Ticketdoorverkoop – fase 1

Prototype van een site voor doorverkoop van tickets: events en tickets tonen,
plus een winkelwagen. **Er zijn nog geen betalingen.**

Stack: SvelteKit 3 (JavaScript), Supabase, plain CSS.

## Starten

Je hebt Node.js 20 of nieuwer nodig (getest met Node 24).

1. **Database klaarzetten.** Open in Supabase de **SQL Editor**, plak de inhoud van
   [`supabase/schema.sql`](supabase/schema.sql) en klik op **Run**. Dat maakt de tabellen
   aan, zet Row Level Security aan en voegt 3 events en 8 tickets toe als testdata.
2. **Omgevingsvariabelen invullen.** Kopieer `.env.example` naar `.env` en vul je waarden in
   (zie hieronder).
3. **Installeren en starten:**
   ```bash
   npm install
   npm run dev
   ```
4. Open <http://localhost:5173>.

Andere commando's: `npm run build` maakt een productiebuild, `npm run preview` draait die build lokaal.

## Omgevingsvariabelen (`.env`)

| Variabele             | Waar te vinden in Supabase                         | Waarvoor                                     |
| --------------------- | -------------------------------------------------- | -------------------------------------------- |
| `PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL               | Adres van je database                        |
| `SUPABASE_SECRET_KEY` | Project Settings → API Keys → Secret key (`sb_secret_…`), of de oude `service_role`-key | Server-side toegang tot de database |

De secret key omzeilt Row Level Security. Hij wordt alleen op de server gebruikt en komt
nooit in de browser (gecontroleerd in de build). Commit `.env` nooit; hij staat al in `.gitignore`.

> **Let op, SvelteKit 3:** `$env/static/private` en `$env/static/public` zijn in SvelteKit 3
> verouderd. Zonder extra configuratie leveren ze zelfs geen enkele variabele meer op. De
> variabelen staan daarom gedeclareerd in [`src/env.js`](src/env.js) en de code importeert ze
> uit `$app/env/private` en `$app/env/public`. Wil je een nieuwe variabele toevoegen? Zet hem
> dan eerst in `src/env.js`. Omdat ze `static` zijn, moeten ze ook bij `npm run build` aanwezig zijn.
>
> Ook nieuw in SvelteKit 3: de alias `$lib` heet nu `#lib`.

## Hoe het in elkaar zit

```
supabase/schema.sql              Tabellen, RLS en testdata
src/env.js                       Declaratie van de omgevingsvariabelen
src/hooks.server.js              Leest en valideert de winkelwagen bij ELK verzoek
src/lib/server/supabase.js       Supabase-client + controleer() voor nette foutafhandeling
src/lib/server/winkelwagen.js    Cookie lezen/schrijven en valideren tegen de database
src/lib/format.js                formatEuro(cent) en formatDatum(iso)
src/routes/+layout.*             Header met teller, melding, footer met disclaimer
src/routes/+page.*               /                 overzicht met "vanaf"-prijs
src/routes/event/[slug]/+page.*  /event/[slug]     tickets + action "toevoegen"
src/routes/winkelwagen/+page.*   /winkelwagen      overzicht + action "verwijderen"
src/app.css                      Alle stijlen (kleuren als CSS-variabelen bovenaan)
```

**Uitgangspunten:**

- **Database alleen server-side.** Alle queries draaien op de server. Alles in een map
  `server/` kan SvelteKit niet naar de browser bundelen.
- **Inkoopprijs blijft geheim.** Queries vragen alleen de kolommen op die een pagina nodig
  heeft; `inkoopprijs_cent` gaat nooit naar de browser.
- **Bedragen in centen.** Bedragen zijn overal integers in centen. Alleen `formatEuro()`
  deelt door 100, voor de weergave.
- **Winkelwagen in een cookie.** Cookie `winkelwagen` bevat een JSON-array van ticket-id's
  (`httpOnly`, `SameSite=Lax`, 30 minuten geldig). Bij elke toevoeging of verwijdering
  begint die 30 minuten opnieuw. Er passen maximaal 10 tickets in.
- **Validatie bij elk verzoek.**
  - `hooks.server.js` haalt de tickets uit de cookie op en gooit alles eruit wat niet meer
    bestaat of niet meer `beschikbaar` is.
  - De bezoeker ziet dan een melding bovenaan de pagina.
  - Kapotte cookies of ongeldige id's worden stil genegeerd.
- **Form actions met Post/Redirect/Get.**
  - Toevoegen en verwijderen gaan via form actions; er wordt nergens vanuit de browser gefetcht.
  - `use:enhance` voorkomt alleen een volledige page reload. Zonder JavaScript werkt alles ook.
  - Na een geslaagde action volgt een redirect (303), zodat de pagina de nieuwe winkelwagen laat zien.

**Validatie testen.** Zet een ticket in je winkelwagen en voer in Supabase dit uit:
`update tickets set status = 'verkocht' where type = 'Staanplaats';`. Herlaad daarna de site.
Onderaan `schema.sql` staat ook hoe je het terugzet.

## Wat er nog NIET werkt

- **Geen betalingen en geen orders.** "Afrekenen" geeft alleen een melding. De tabellen
  `orders` en `order_tickets` bestaan wel, maar worden nog niet gebruikt (geen Mollie, geen
  e-mail, geen levering van tickets).
- **Geen reservering.**
  - Een ticket in je winkelwagen blijft `beschikbaar` voor anderen, dus twee bezoekers kunnen
    hetzelfde ticket in hun winkelwagen hebben.
  - `gereserveerd_tot` wordt nog niet gebruikt. Een ticket met status `gereserveerd` geldt als
    niet beschikbaar, ook als de reserveringstijd voorbij is.
  - Dit moet in fase 2 bij het afrekenen opgelost worden, het liefst met één atomaire
    database-update.
- **Geen beheer.** Events en tickets voeg je toe via de Supabase-tabeleditor of SQL.
- **Geen gebruikersaccounts, tests of deployment.** De app gebruikt `adapter-auto`; kies een
  adapter als je weet waar hij komt te draaien.
- **Kleine kanttekening bij "actueel".** SvelteKit laadt de gegevens van een link al zodra je
  eroverheen hovert (`data-sveltekit-preload-data="hover"` in `src/app.html`). Wie binnen een
  paar seconden na het hoveren klikt, ziet die iets eerder opgehaalde gegevens. Bij elke echte
  page load en na elke action wordt opnieuw gevalideerd. Wil je dit strikt? Haal dan dat
  attribuut weg uit `src/app.html`.
- **Verlopen events** verdwijnen van de homepage, maar hun eventpagina blijft bereikbaar.
