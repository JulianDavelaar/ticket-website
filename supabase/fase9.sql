-- =====================================================================
-- Ticketmaatje – fase 9: events en tickets beheren in /admin
-- =====================================================================
-- Voer dit uit NA fase8.sql (Supabase → SQL Editor → New query → Run).
-- Mag vaker uitgevoerd worden.
--
-- Wat het doet:
--   1. events.verborgen_op: een verborgen event is weg uit de winkel, maar
--      blijft bestaan (samen met de orders die eraan hangen).
--   2. verwijder_event(): verwijdert een event met zijn tickets, alleen als
--      geen enkel ticket ooit in een order heeft gezeten.
--   3. reserveer_tickets(): vervangt die uit fase8.sql. Enige verschil:
--      tickets van een verborgen event gelden als "niet beschikbaar".


-- ---------------------------------------------------------------------
-- 1. Verbergen
-- ---------------------------------------------------------------------

alter table events add column if not exists verborgen_op timestamptz;


-- ---------------------------------------------------------------------
-- 2. verwijder_event(p_event_id)
--
-- Geeft terug:
--   'verwijderd'       event en tickets zijn weg
--   'heeft_orders'     er heeft ooit een ticket in een order gezeten: niets gewijzigd
--   'bestaat_niet'     geen event met dit id
-- Alles in één transactie: of alles gaat weg, of niets.
-- ---------------------------------------------------------------------

create or replace function verwijder_event(p_event_id uuid)
returns text
language plpgsql
set search_path = public
as $$
begin
  -- Vergrendel het event, zodat er tijdens het controleren niets bij komt.
  perform 1 from events where id = p_event_id for update;
  if not found then
    return 'bestaat_niet';
  end if;

  -- Vergrendel ook de tickets: een lopende reservering moet eerst klaar zijn.
  perform 1 from tickets where event_id = p_event_id order by id for update;

  if exists (
    select 1
    from tickets t
    where t.event_id = p_event_id
      and (t.order_id is not null
           or exists (select 1 from order_tickets ot where ot.ticket_id = t.id))
  ) then
    return 'heeft_orders';
  end if;

  delete from tickets where event_id = p_event_id;
  delete from events where id = p_event_id;
  return 'verwijderd';
end;
$$;


-- ---------------------------------------------------------------------
-- 3. reserveer_tickets(): zelfde als in fase8.sql, plus de controle op
--    verborgen events. (Zie fase2.sql voor de volledige uitleg.)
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
  v_ordernummer      text;
  v_pogingen         integer := 0;
begin
  if p_ticket_ids is null or cardinality(p_ticket_ids) = 0 then
    raise exception 'Geen tickets opgegeven';
  end if;

  -- Verlopen reserveringen eerst opruimen, anders lijken die tickets bezet.
  perform release_expired_reservations();

  -- Vergrendel de tickets (vaste volgorde op id voorkomt deadlocks).
  perform 1 from tickets where id = any (p_ticket_ids) order by id for update;

  -- 1. Welke tickets bestaan niet (meer), zijn niet beschikbaar, of horen
  --    bij een verborgen event?
  select coalesce(array_agg(gevraagd.id), '{}')
  into v_niet_beschikbaar
  from unnest(p_ticket_ids) as gevraagd (id)
  left join tickets t on t.id = gevraagd.id
  left join events e on e.id = t.event_id
  where t.id is null
     or t.status <> 'beschikbaar'
     or e.verborgen_op is not null;

  if cardinality(v_niet_beschikbaar) > 0 then
    return jsonb_build_object('niet_beschikbaar', to_jsonb(v_niet_beschikbaar));
  end if;

  -- Het bedrag rekenen we hier uit, op basis van de prijzen in de database.
  select sum(verkoopprijs_cent) into v_bedrag_cent
  from tickets
  where id = any (p_ticket_ids);

  -- 3. Order (met ordernummer; bij een botsing opnieuw) + koppeltabel
  loop
    begin
      insert into orders (email, bedrag_cent)
      values (p_email, v_bedrag_cent)
      returning id, ordernummer into v_order_id, v_ordernummer;
      exit;
    exception when unique_violation then
      v_pogingen := v_pogingen + 1;
      if v_pogingen >= 5 then
        raise exception 'Kon geen uniek ordernummer maken na % pogingen', v_pogingen;
      end if;
    end;
  end loop;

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
    'ordernummer', v_ordernummer,
    'bedrag_cent', v_bedrag_cent,
    'niet_beschikbaar', '[]'::jsonb
  );
end;
$$;


-- ---------------------------------------------------------------------
-- Rechten
-- ---------------------------------------------------------------------

revoke execute on function verwijder_event(uuid)            from public, anon, authenticated;
grant  execute on function verwijder_event(uuid)            to service_role;
revoke execute on function reserveer_tickets(uuid[], text)  from public, anon, authenticated;
grant  execute on function reserveer_tickets(uuid[], text)  to service_role;

notify pgrst, 'reload schema';
