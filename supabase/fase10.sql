-- =====================================================================
-- Ticketmaatje – fase 10: restyle, dag/soort, beschrijvingen en foto's
-- =====================================================================
-- Voer dit uit NA fase9.sql (Supabase → SQL Editor → New query → Run).
-- Mag vaker uitgevoerd worden.
--
-- Wat het doet:
--   1. tickets.dag en tickets.soort: het vrije veld "type" wordt opgesplitst
--      in een dag (Vrijdag, Zaterdag, Weekend, … of leeg) en een soort
--      (Regular, Staanplaats, VIP, …). Bestaande tickets worden omgezet.
--      "type" blijft bestaan en wordt automatisch gevuld ("Zaterdag · Regular"),
--      zodat mails, bedankpagina en oude code gewoon blijven werken.
--   2. tickets.afbeelding, events.afbeelding: welke stockfoto erbij hoort
--      (de sleutel uit src/lib/stockfotos.js, bv. "festival-1").
--   3. events.beschrijving en events.website: eigen tekst en de officiële site.
--   4. aanvragen.event_id, .dag, .soort: een aanvraag voor een bestaand event.
--   5. verkocht_sinds(): hoeveel tickets er recent verkocht zijn, voor de
--      badge "Veel gevraagd".


-- ---------------------------------------------------------------------
-- 1. Dag en soort
-- ---------------------------------------------------------------------

alter table tickets add column if not exists dag   text;
alter table tickets add column if not exists soort text;

alter table tickets drop constraint if exists tickets_dag_lengte;
alter table tickets add constraint tickets_dag_lengte
  check (dag is null or char_length(dag) between 1 and 40);
alter table tickets drop constraint if exists tickets_soort_lengte;
alter table tickets add constraint tickets_soort_lengte
  check (soort is null or char_length(soort) between 1 and 100);

-- splits_tickettype('Dagticket zaterdag') → dag 'Zaterdag', soort 'Regular'
-- Herkent een weekdag of "weekend(ticket)" als los woord; de rest is de soort.
-- Blijft er niets (of alleen "dagticket"/"ticket") over, dan is de soort "Regular".
create or replace function splits_tickettype(p_type text, out dag text, out soort text)
language plpgsql
immutable
set search_path = public
as $$
declare
  v_dagwoord text;
  v_rest     text;
begin
  v_dagwoord := substring(
    lower(coalesce(p_type, ''))
    from '\m(maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|weekend)(?:ticket)?\M'
  );

  if v_dagwoord is null then
    dag := null;
    v_rest := coalesce(p_type, '');
  else
    dag := initcap(v_dagwoord);
    v_rest := regexp_replace(
      p_type,
      '\m(maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|weekend)(ticket)?\M',
      '',
      'i'
    );
  end if;

  -- Losse leestekens en spaties aan de randen weg ("Zaterdag – VIP" → "VIP").
  v_rest := btrim(regexp_replace(v_rest, '\s+', ' ', 'g'), ' -–·,:/');

  if v_rest = '' or lower(v_rest) in ('dagticket', 'ticket', 'dag', 'tickets') then
    soort := 'Regular';
  else
    soort := v_rest;
  end if;
end;
$$;

-- Houdt dag, soort en type op elkaar afgestemd.
--  - Nieuwe code vult dag en soort; type wordt daaruit opgebouwd.
--  - Oude code (alleen type) blijft werken: dan wordt type opgesplitst.
create or replace function tickets_type_bijwerken()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_split record;
begin
  new.dag   := nullif(btrim(new.dag), '');
  new.soort := nullif(btrim(new.soort), '');

  if (tg_op = 'UPDATE'
      and new.type is distinct from old.type
      and new.dag is not distinct from old.dag
      and new.soort is not distinct from old.soort)
     or new.soort is null then
    v_split   := splits_tickettype(new.type);
    new.dag   := v_split.dag;
    new.soort := v_split.soort;
  end if;

  new.type := case when new.dag is null then new.soort else new.dag || ' · ' || new.soort end;
  return new;
end;
$$;

drop trigger if exists tickets_type_bijwerken on tickets;
create trigger tickets_type_bijwerken
  before insert or update on tickets
  for each row execute function tickets_type_bijwerken();

-- Bestaande tickets omzetten (de trigger doet het werk).
update tickets set dag = dag where soort is null;

alter table tickets alter column soort set not null;

create index if not exists tickets_event_dag_soort_idx on tickets (event_id, dag, soort);


-- ---------------------------------------------------------------------
-- 2. Afbeeldingen (sleutel uit src/lib/stockfotos.js)
-- ---------------------------------------------------------------------

alter table tickets add column if not exists afbeelding text;
alter table events  add column if not exists afbeelding text;

alter table tickets drop constraint if exists tickets_afbeelding_sleutel;
alter table tickets add constraint tickets_afbeelding_sleutel
  check (afbeelding is null or afbeelding ~ '^[a-z0-9-]{1,60}$');
alter table events drop constraint if exists events_afbeelding_sleutel;
alter table events add constraint events_afbeelding_sleutel
  check (afbeelding is null or afbeelding ~ '^[a-z0-9-]{1,60}$');


-- ---------------------------------------------------------------------
-- 3. Beschrijving en officiële website
-- ---------------------------------------------------------------------

alter table events add column if not exists beschrijving text;
alter table events add column if not exists website      text;

alter table events drop constraint if exists events_beschrijving_lengte;
alter table events add constraint events_beschrijving_lengte
  check (beschrijving is null or char_length(beschrijving) <= 2000);
alter table events drop constraint if exists events_website_https;
alter table events add constraint events_website_https
  check (website is null or (website ~ '^https://[^\s]+$' and char_length(website) <= 500));


-- ---------------------------------------------------------------------
-- 4. Aanvragen voor een bestaand event
-- ---------------------------------------------------------------------

alter table aanvragen add column if not exists event_id uuid references events (id) on delete set null;
alter table aanvragen add column if not exists dag      text;
alter table aanvragen add column if not exists soort    text;

alter table aanvragen drop constraint if exists aanvragen_dag_lengte;
alter table aanvragen add constraint aanvragen_dag_lengte
  check (dag is null or char_length(dag) <= 40);
alter table aanvragen drop constraint if exists aanvragen_soort_lengte;
alter table aanvragen add constraint aanvragen_soort_lengte
  check (soort is null or char_length(soort) <= 100);


-- ---------------------------------------------------------------------
-- 5. verkocht_sinds(p_sinds): verkochte tickets per event, dag en soort
--    met een betaling na p_sinds. Terugbetaalde tickets tellen niet mee
--    (die staan op 'vervallen').
-- ---------------------------------------------------------------------

create or replace function verkocht_sinds(p_sinds timestamptz)
returns table (event_id uuid, dag text, soort text, aantal integer)
language sql
stable
set search_path = public
as $$
  select t.event_id, t.dag, t.soort, count(*)::integer
  from tickets t
  join orders o on o.id = t.order_id
  where t.status = 'verkocht'
    and o.betaald_op >= p_sinds
  group by t.event_id, t.dag, t.soort;
$$;


-- ---------------------------------------------------------------------
-- Rechten
-- ---------------------------------------------------------------------

revoke execute on function splits_tickettype(text)         from public, anon, authenticated;
grant  execute on function splits_tickettype(text)         to service_role;
revoke execute on function verkocht_sinds(timestamptz)     from public, anon, authenticated;
grant  execute on function verkocht_sinds(timestamptz)     to service_role;

notify pgrst, 'reload schema';
