# CLAUDE.md — Ticketmaatje

Site voor doorverkoop van tickets. **Alle uitleg staat in [README.md](README.md)** — dat is de
volledige handleiding (fases, database, Mollie, admin, deploy). Dit bestand bevat alleen de
afspraken waar je je als agent aan houdt.

## Stack

SvelteKit 3 (JavaScript, **geen** TypeScript), Svelte 5 runes, Supabase, Mollie, Resend,
plain CSS, Vercel. Node 20+.

```bash
npm install
npm run dev      # dev-server
npm run build    # de enige geautomatiseerde controle die er is
```

## Taal

Alles in het **Nederlands**: variabelen, functies, bestandsnamen, commentaar, commits, UI-teksten.
Dus `laadWinkelwagen()`, niet `loadCart()`. Engels alleen waar een API het afdwingt
(`export function handle`, Mollie-statussen als `paid`).

## Codestijl

- **Tabs** voor inspringen, enkele quotes, puntkomma's. Bestaande bestanden zijn CRLF; laat dat zo.
- Commentaar legt uit **waarom**, niet wat. Volg de toon van de bestaande bestanden: korte
  alinea's boven een functie, in gewone taal.
- **Svelte 5 runes** (`$state`, `$derived`, `$props`), geen `export let` of oude stores.
- Imports uit `#lib/...` (niet `$lib`), env uit `$app/env/private` en `$app/env/public`
  (niet `$env/static/...`, dat is verwijderd in SvelteKit 3).

## Harde regels

1. **Nieuwe omgevingsvariabele?** Declareer hem eerst in [`src/env.js`](src/env.js); de waarde komt
   in `.env` en in `.env.example` (met uitleg). Zonder declaratie werkt hij niet.
2. **Bedragen zijn altijd integers in centen.** Omzetten gebeurt alleen in `centNaarMollieBedrag()`
   (naar Mollie) en `formatEuro()` (weergave). Nooit floats, nooit rekenen in euro's.
3. **`inkoopprijs_cent` gaat nooit naar de browser.** Controleer dat bij elke nieuwe query of
   `load`-functie.
4. **Database en Mollie draaien alleen server-side**, in `src/lib/server/`. SvelteKit kan die map
   niet naar de browser bundelen; houd het zo.
5. **CSRF niet aanraken.** `csrf: { trustedOrigins: ['*'] }` in `vite.config.js` staat er bewust:
   de check is nagebouwd in `src/lib/server/csrf.js` met precies één uitzondering
   (`/api/webhook`). Wijzig het een niet zonder het ander. Zie README → CSRF-bescherming.
6. **Mollie blijft lokaal in testmodus** (`test_…`). Een live-key wordt buiten Vercel Production
   geweigerd; laat die controle staan.
7. **Nooit `.env` committen**, en geen sleutels of wachtwoorden in code, log of commit-tekst.
   `.claude/settings.json` blokkeert het lezen van `.env*`, plus `git push` en `npm publish`.
   Dat is opzet: probeer er niet omheen te werken. Moet je weten wélke variabelen er bestaan,
   kijk dan in [`.env.example`](.env.example) en [`src/env.js`](src/env.js) — daar staan de namen
   en de uitleg, zonder de waarden.

## Database-migraties

Migraties zijn genummerde bestanden `supabase/faseN.sql`, die de gebruiker **met de hand** in de
Supabase SQL Editor uitvoert. Er is geen migratietool.

- **Wijzig nooit een bestaand `faseN.sql`-bestand.** Voeg een nieuw, hoger genummerd bestand toe.
- Elk bestand moet veilig vaker uit te voeren zijn (`if not exists`, `create or replace`).
- Vervang je een databasefunctie, zet er dan in het bestand én in de README bij welke eerdere
  fase hij vervangt.
- Zet in de README (hoofdstuk **Starten** en **Hoe het in elkaar zit**) wat het nieuwe bestand doet,
  en of het vóór de code live moet.

## Opmaak

- Kleuren, afstanden en schaduwen staan in één bestand: [`src/thema.css`](src/thema.css).
  Geen losse kleurcodes in componenten.
- **Verander je een kleur, controleer dan het contrast:** tekst ≥ 4,5:1, randen en focusranden
  ≥ 3:1 (WCAG AA). De krapste combinaties staan in de README; werk die tabel bij.
- Alle afbeeldingen staan in [`src/lib/afbeeldingen.js`](src/lib/afbeeldingen.js).
  Favicons, deelplaatje en mail-logo in `static/` zijn **gegenereerd** door
  `scripts/maak-afbeeldingen.mjs` — pas die nooit met de hand aan.
- Bedrijfs- en beleidsgegevens staan in
  [`src/lib/bedrijfsgegevens.js`](src/lib/bedrijfsgegevens.js), niet verspreid door de code.
- Mobiel eerst: de meeste bezoekers komen op een telefoon. Test op 375 px breed.

## Testen

Er zijn **geen automatische tests**. `npm run build` is de enige geautomatiseerde controle.
Verder test je met de hand; betalingen via een cloudflared-tunnel (README → Testbetalingen doen).
Beweer nooit dat iets getest is als je het niet hebt gedraaid.

> **Let op op Windows:** `npm run build` compileert goed, maar struikelt daarna in
> `@sveltejs/adapter-vercel` over `EPERM: operation not permitted, symlink … (shop).func`.
> Windows laat symlinks alleen toe met Developer Mode aan (Instellingen → Systeem → Voor
> ontwikkelaars) of in een terminal als administrator. Op Vercel zelf (Linux) gaat het goed.
> **Zie je precies deze fout, dan is dat geen fout in jouw wijziging:** alles tot en met
> `✓ built in …` is de echte controle.

## Afronden van een wijziging

1. `npm run build` draait zonder fouten.
2. **README.md bijgewerkt** — dat hoort bij elke functionele wijziging, niet achteraf.
   Zet nieuwe beperkingen onder **Wat er nog NIET werkt**.
3. Commit-tekst in het Nederlands: één regel die beschrijft wat de gebruiker merkt, bijvoorbeeld
   `Uitgelicht-vinkje in de admin, carrousel op mobiel, rustige logo-hover`.
