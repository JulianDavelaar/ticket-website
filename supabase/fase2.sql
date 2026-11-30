-- =====================================================================
-- Ticketmaatje – fase 2: betalingen
-- Voer dit uit NA schema.sql, en daarna fase3.sql en fase8.sql (die vervangen
-- verwerk_betaald en reserveer_tickets). Plak het hele bestand in de Supabase
-- SQL-editor en klik "Run". Je kunt het veilig vaker uitvoeren.
--
-- Waarom databasefuncties? supabase-js kent geen transacties. Alles wat
-- in één keer moet gebeuren (controleren + reserveren + order maken)
-- staat daarom hieronder als Postgres-functie. Elke functie draait als
-- één transactie: gaat er halverwege iets mis, dan wordt alles teruggedraaid.
-- De app roept ze aan met supabase.rpc('naam', { ... }).
-- =====================================================================


-- ---------------------------------------------------------------------
-- Nieuwe kolom: voor welke order is dit ticket gereserveerd of verkocht?
-- Zo raakt een (late) webhook nooit de tickets van een andere order.
-- ---------------------------------------------------------------------

alter table tickets add column if not exists order_id uuid references orders (id);

create index if not exists tickets_order_id_idx on tickets (order_id);

-- Eén Mollie-betaling hoort bij precies één order.
create unique index if not exists orders_mollie_payment_id_idx
  on orders (mollie_payment_id) where mollie_payment_id is not null;


-- ---------------------------------------------------------------------
-- release_expired_reservations()
-- Zet verlopen reserveringen terug op 'beschikbaar'.
-- Geeft het aantal vrijgegeven tickets terug.
-- ---------------------------------------------------------------------

create or replace function release_expired_reservations()
returns integer
language plpgsql
set search_path = public
as $$
declare
  aantal integer;
begin
  update tickets
  set status = 'beschikbaar', gereserveerd_tot = null, order_id = null
  where status = 'gereserveerd'
    and gereserveerd_tot < now();

  get diagnostics aantal = row_count;
  return aantal;
end;
$$;


-- ---------------------------------------------------------------------
-- reserveer_tickets(ticket_ids, email)
-- Stap 1-3 van afrekenen, in één transactie:
--   1. controleer dat alle tickets nog 'beschikbaar' zijn
--   2. zet ze op 'gereserveerd' tot nu + 20 minuten
--   3. maak de order en de order_tickets aan
--
-- Geeft JSON terug:
--   gelukt:  { "order_id": "...", "bedrag_cent": 14900, "niet_beschikbaar": [] }
--   mislukt: { "niet_beschikbaar": ["<ticket-id>", ...] }   (er is dan niets veranderd)
-- ---------------------------------------------------------------------

create or replace function reserveer_tickets(p_ticket_ids uuid[], p_email text)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_niet_beschikbaar uuid[];
  v_bedrag_cent      integer;
  v_order_id         uuid;
begin
  if p_ticket_ids is null or cardinality(p_ticket_ids) = 0 then
    raise exception 'Geen tickets opgegeven';
  end if;

  -- Verlopen reserveringen eerst opruimen, anders lijken die tickets bezet.
  perform release_expired_reservations();

  -- Vergrendel de tickets. Probeert iemand anders tegelijk dezelfde tickets
  -- af te rekenen, dan wacht die tot deze transactie klaar is.
  -- (Vaste volgorde op id voorkomt deadlocks.)
  perform 1 from tickets where id = any (p_ticket_ids) order by id for update;

  -- 1. Welke tickets bestaan niet (meer) of zijn niet beschikbaar?
  select coalesce(array_agg(gevraagd.id), '{}')
  into v_niet_beschikbaar
  from unnest(p_ticket_ids) as gevraagd (id)
  left join tickets t on t.id = gevraagd.id
  where t.id is null or t.status <> 'beschikbaar';

  if cardinality(v_niet_beschikbaar) > 0 then
    return jsonb_build_object('niet_beschikbaar', to_jsonb(v_niet_beschikbaar));
  end if;

  -- Het bedrag rekenen we hier uit, op basis van de prijzen in de database.
  select sum(verkoopprijs_cent) into v_bedrag_cent
  from tickets
  where id = any (p_ticket_ids);

  -- 3. Order + koppeltabel
  insert into orders (email, bedrag_cent)
  values (p_email, v_bedrag_cent)
  returning id into v_order_id;

  insert into order_tickets (order_id, ticket_id)
  select v_order_id, unnest(p_ticket_ids);

  -- 2. Reserveren
  update tickets
  set status = 'gereserveerd',
      gereserveerd_tot = now() + interval '20 minutes',
      order_id = v_order_id
  where id = any (p_ticket_ids);

  return jsonb_build_object(
    'order_id', v_order_id,
    'bedrag_cent', v_bedrag_cent,
    'niet_beschikbaar', '[]'::jsonb
  );
end;
$$;


-- ---------------------------------------------------------------------
-- annuleer_reservering(order_id)
-- Draait reserveer_tickets terug als het aanmaken van de Mollie-betaling
-- mislukt: tickets terug op 'beschikbaar', order + order_tickets weg.
-- Doet niets als de order niet (meer) 'open' is.
-- ---------------------------------------------------------------------

create or replace function annuleer_reservering(p_order_id uuid)
returns void
language plpgsql
set search_path = public
as $$
declare
  v_status text;
begin
  select status into v_status from orders where id = p_order_id for update;

  if v_status is distinct from 'open' then
    return;
  end if;

  update tickets
  set status = 'beschikbaar', gereserveerd_tot = null, order_id = null
  where order_id = p_order_id and status = 'gereserveerd';

  delete from order_tickets where order_id = p_order_id;
  delete from orders where id = p_order_id;
end;
$$;


-- ---------------------------------------------------------------------
-- verwerk_betaald(order_id)
-- Webhook meldt 'paid': order op 'betaald', tickets op 'verkocht'.
--
-- Idempotent: staat de order al op betaald/geleverd/terugbetaald, dan
-- gebeurt er niets. De order wordt vergrendeld, dus twee webhooks
-- tegelijk worden netjes na elkaar afgehandeld.
--
-- Randgeval: de reservering was al verlopen en een ticket is intussen
-- door iemand anders gereserveerd of gekocht. Dat ticket kunnen we niet
-- leveren; het aantal staat in "missende_tickets" (handmatig terugbetalen).
--
-- Geeft JSON terug: { "resultaat": "betaald" | "al_verwerkt" | "onbekende_order",
--                     "missende_tickets": 0 }
-- ---------------------------------------------------------------------

create or replace function verwerk_betaald(p_order_id uuid)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_status   text;
  v_missend  integer;
begin
  select status into v_status from orders where id = p_order_id for update;

  if v_status is null then
    return jsonb_build_object('resultaat', 'onbekende_order');
  end if;

  if v_status <> 'open' then
    return jsonb_build_object('resultaat', 'al_verwerkt');
  end if;

  perform 1
  from tickets t
  join order_tickets ot on ot.ticket_id = t.id
  where ot.order_id = p_order_id
  order by t.id
  for update of t;

  -- Verkoop de tickets die nog voor deze order gereserveerd zijn, of die na
  -- een verlopen reservering vrij zijn gekomen en door niemand zijn opgepakt.
  update tickets t
  set status = 'verkocht', gereserveerd_tot = null, order_id = p_order_id
  from order_tickets ot
  where ot.ticket_id = t.id
    and ot.order_id = p_order_id
    and (t.order_id = p_order_id or (t.status = 'beschikbaar' and t.order_id is null));

  select count(*) into v_missend
  from order_tickets ot
  join tickets t on t.id = ot.ticket_id
  where ot.order_id = p_order_id
    and t.order_id is distinct from p_order_id;

  update orders set status = 'betaald' where id = p_order_id;

  return jsonb_build_object('resultaat', 'betaald', 'missende_tickets', v_missend);
end;
$$;


-- ---------------------------------------------------------------------
-- geef_tickets_vrij(order_id)
-- Webhook meldt 'expired', 'failed' of 'canceled': de order blijft 'open',
-- de tickets van DEZE order gaan terug op 'beschikbaar'.
-- Idempotent: is de order niet 'open', dan gebeurt er niets.
--
-- Geeft JSON terug: { "resultaat": "vrijgegeven" | "al_verwerkt" | "onbekende_order",
--                     "aantal": 2 }
-- ---------------------------------------------------------------------

create or replace function geef_tickets_vrij(p_order_id uuid)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_status text;
  v_aantal integer;
begin
  select status into v_status from orders where id = p_order_id for update;

  if v_status is null then
    return jsonb_build_object('resultaat', 'onbekende_order');
  end if;

  if v_status <> 'open' then
    return jsonb_build_object('resultaat', 'al_verwerkt');
  end if;

  update tickets
  set status = 'beschikbaar', gereserveerd_tot = null, order_id = null
  where order_id = p_order_id and status = 'gereserveerd';

  get diagnostics v_aantal = row_count;

  return jsonb_build_object('resultaat', 'vrijgegeven', 'aantal', v_aantal);
end;
$$;


-- ---------------------------------------------------------------------
-- Rechten: alleen de server (secret key = rol service_role) mag deze
-- functies aanroepen, niet iemand met de publieke anon-key.
-- ---------------------------------------------------------------------

revoke execute on function release_expired_reservations()   from public, anon, authenticated;
revoke execute on function reserveer_tickets(uuid[], text)   from public, anon, authenticated;
revoke execute on function annuleer_reservering(uuid)        from public, anon, authenticated;
revoke execute on function verwerk_betaald(uuid)             from public, anon, authenticated;
revoke execute on function geef_tickets_vrij(uuid)           from public, anon, authenticated;

grant execute on function release_expired_reservations()   to service_role;
grant execute on function reserveer_tickets(uuid[], text)   to service_role;
grant execute on function annuleer_reservering(uuid)        to service_role;
grant execute on function verwerk_betaald(uuid)             to service_role;
grant execute on function geef_tickets_vrij(uuid)           to service_role;

-- Laat de Supabase-API de nieuwe kolom en functies direct zien.
notify pgrst, 'reload schema';


-- ---------------------------------------------------------------------
-- Handige queries bij het debuggen (niet automatisch uitvoeren):
--
-- Laatste orders met hun tickets:
--   select o.aangemaakt_op, o.id, o.status, o.bedrag_cent, o.mollie_payment_id,
--          t.type, t.status as ticket_status, t.gereserveerd_tot, t.order_id
--   from orders o
--   join order_tickets ot on ot.order_id = o.id
--   join tickets t on t.id = ot.ticket_id
--   order by o.aangemaakt_op desc;
--
-- Alle tickets weer vrijgeven (alleen in testomgeving!):
--   update tickets set status = 'beschikbaar', gereserveerd_tot = null, order_id = null
--   where status <> 'beschikbaar';
-- ---------------------------------------------------------------------
