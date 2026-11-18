-- =====================================================================
-- Ticket-doorverkoop – fase 1
-- Plak dit hele bestand in de Supabase SQL-editor en klik "Run".
--
-- Bedragen staan ALTIJD in centen als integer (4950 = € 49,50).
-- =====================================================================

-- Opnieuw beginnen? Haal dan de streepjes voor deze regels weg.
-- LET OP: dit wist alle gegevens in deze tabellen.
-- drop table if exists order_tickets;
-- drop table if exists orders;
-- drop table if exists tickets;
-- drop table if exists events;


-- ---------------------------------------------------------------------
-- Tabellen
-- ---------------------------------------------------------------------

create table events (
  id            uuid primary key default gen_random_uuid(),
  naam          text not null,
  datum         timestamptz not null,
  locatie       text not null,
  slug          text not null unique,
  aangemaakt_op timestamptz not null default now()
);

create table tickets (
  id                uuid primary key default gen_random_uuid(),
  event_id          uuid not null references events (id),
  type              text not null,
  inkoopprijs_cent  integer not null check (inkoopprijs_cent >= 0),
  verkoopprijs_cent integer not null check (verkoopprijs_cent >= 0),
  status            text not null default 'beschikbaar'
                    check (status in ('beschikbaar', 'gereserveerd', 'verkocht')),
  gereserveerd_tot  timestamptz
);

-- Snel alle beschikbare tickets van één event vinden.
create index tickets_event_id_status_idx on tickets (event_id, status);

create table orders (
  id                uuid primary key default gen_random_uuid(),
  email             text not null,
  bedrag_cent       integer not null check (bedrag_cent >= 0),
  status            text not null default 'open'
                    check (status in ('open', 'betaald', 'geleverd', 'terugbetaald')),
  mollie_payment_id text,
  aangemaakt_op     timestamptz not null default now()
);

create table order_tickets (
  order_id  uuid not null references orders (id),
  ticket_id uuid not null references tickets (id),
  primary key (order_id, ticket_id)
);


-- ---------------------------------------------------------------------
-- Beveiliging: Row Level Security aan, zonder policies.
-- Gevolg: met de publieke anon-key kan niemand iets lezen of schrijven.
-- De app gebruikt server-side de secret key, die RLS omzeilt.
-- ---------------------------------------------------------------------

alter table events        enable row level security;
alter table tickets       enable row level security;
alter table orders        enable row level security;
alter table order_tickets enable row level security;


-- ---------------------------------------------------------------------
-- Testdata: 3 events en 8 tickets (verzonnen namen)
-- ---------------------------------------------------------------------

insert into events (naam, datum, locatie, slug) values
  ('Kanaalklanken Festival 2027', '2027-06-12 12:00:00+02', 'Utrecht',   'kanaalklanken-2027'),
  ('Jazz aan de Maas',            '2027-03-20 20:00:00+01', 'Rotterdam', 'jazz-aan-de-maas-2027'),
  ('Comedyavond De Lachspiegel',  '2027-02-05 20:30:00+01', 'Den Haag',  'lachspiegel-feb-2027');

-- Tickets koppelen we via de slug, zodat je geen uuid's hoeft over te typen.
insert into tickets (event_id, type, inkoopprijs_cent, verkoopprijs_cent, status)
select e.id, t.type, t.inkoopprijs_cent, t.verkoopprijs_cent, t.status
from (values
  ('kanaalklanken-2027',    'Weekendticket',        12500, 14900, 'beschikbaar'),
  ('kanaalklanken-2027',    'Weekendticket',        12500, 15500, 'beschikbaar'),
  ('kanaalklanken-2027',    'Dagticket zaterdag',    6500,  7900, 'beschikbaar'),
  ('kanaalklanken-2027',    'Dagticket zondag',      6500,  7500, 'verkocht'),
  ('jazz-aan-de-maas-2027', 'Staanplaats',           4500,  5200, 'beschikbaar'),
  ('jazz-aan-de-maas-2027', 'Zitplaats balkon',      6000,  6900, 'beschikbaar'),
  ('lachspiegel-feb-2027',  'Rij 3, stoel 12',       2950,  3500, 'beschikbaar'),
  ('lachspiegel-feb-2027',  'Rij 3, stoel 13',       2950,  3500, 'beschikbaar')
) as t (slug, type, inkoopprijs_cent, verkoopprijs_cent, status)
join events e on e.slug = t.slug;


-- ---------------------------------------------------------------------
-- Handig om de winkelwagen-validatie te testen (niet automatisch uitvoeren):
-- zet een ticket in je winkelwagen, voer dan dit uit en herlaad de site.
--
-- update tickets set status = 'verkocht'
-- where type = 'Staanplaats';
--
-- En terugzetten:
-- update tickets set status = 'beschikbaar'
-- where type = 'Staanplaats';
-- ---------------------------------------------------------------------
