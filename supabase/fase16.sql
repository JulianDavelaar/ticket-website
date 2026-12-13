-- =====================================================================
-- Ticketmaatje – fase 16: tickets aanbieden (klanten verkopen aan ons)
-- =====================================================================
-- Voer dit uit NA fase15.sql (Supabase → SQL Editor → New query → Run).
-- Mag vaker uitgevoerd worden.
--
-- aanbiedingen: klanten die via /tickets-verkopen hun tickets aan Ticketmaatje
-- aanbieden. Werkt net als de tabel aanvragen (fase7.sql): de site slaat het
-- op en mailt het naar info@; in /admin staat de lijst met een knop
-- "Afgehandeld". Alleen de server (service-role key) leest en schrijft hier.

create table if not exists aanbiedingen (
  id              uuid primary key default gen_random_uuid(),
  event_naam      text not null check (char_length(event_naam) between 2 and 200),
  datum           date not null,
  aantal          integer not null check (aantal between 1 and 20),
  soort           text check (soort is null or char_length(soort) <= 100),
  vraagprijs_cent integer check (vraagprijs_cent is null or vraagprijs_cent between 0 and 10000000),  -- per ticket
  naam            text not null check (char_length(naam) between 2 and 100),
  email           text not null check (char_length(email) <= 254),
  telefoon        text check (telefoon is null or char_length(telefoon) <= 30),
  opmerking       text check (opmerking is null or char_length(opmerking) <= 1000),
  status          text not null default 'nieuw' check (status in ('nieuw', 'afgehandeld')),
  aangemaakt_op   timestamptz not null default now(),
  afgehandeld_op  timestamptz
);

create index if not exists aanbiedingen_status_idx on aanbiedingen (status, aangemaakt_op desc);

alter table aanbiedingen enable row level security;

notify pgrst, 'reload schema';
