-- =====================================================================
-- Ticketmaatje – fase 15: "X mensen bekijken dit event nu"
-- =====================================================================
-- Voer dit uit NA fase14.sql en VÓÓRDAT de nieuwe eventpagina live gaat
-- (Supabase → SQL Editor → New query → plak dit hele bestand → Run).
-- Mag vaker uitgevoerd worden.
--
-- Echte tellingen, geen verzonnen getallen (ACM: nep-drukte is misleidend).
-- Elke open eventpagina meldt zich elke 30 seconden (src/routes/api/kijkers).
-- "Nu" = gemeld in de afgelopen 2 minuten. We bewaren geen IP-adres of
-- andere persoonsgegevens: alleen een willekeurige code per browser, en
-- regels ouder dan een dag worden automatisch opgeruimd.

create table if not exists event_kijkers (
  event_id  uuid not null references events (id) on delete cascade,
  bezoeker  text not null check (char_length(bezoeker) between 16 and 64),
  gezien_op timestamptz not null default now(),
  primary key (event_id, bezoeker)
);

create index if not exists event_kijkers_gezien_idx on event_kijkers (event_id, gezien_op);

alter table event_kijkers enable row level security;

-- Meldt een bezoeker aan en geeft terug hoeveel verschillende bezoekers
-- (inclusief deze) het event de afgelopen 2 minuten bekeken.
create or replace function meld_kijker(p_event uuid, p_bezoeker text)
returns integer
language plpgsql
set search_path = public
as $$
declare
  aantal integer;
begin
  insert into event_kijkers (event_id, bezoeker, gezien_op)
  values (p_event, p_bezoeker, now())
  on conflict (event_id, bezoeker) do update set gezien_op = now();

  -- Af en toe opruimen (ongeveer 1 op de 50 keer)
  if random() < 0.02 then
    delete from event_kijkers where gezien_op < now() - interval '1 day';
  end if;

  select count(*) into aantal
  from event_kijkers
  where event_id = p_event and gezien_op > now() - interval '2 minutes';

  return aantal;
end;
$$;

notify pgrst, 'reload schema';
