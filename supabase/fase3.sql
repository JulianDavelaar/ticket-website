-- =====================================================================
-- Ticket-doorverkoop – fase 3: admin-werklijst
-- Voer dit uit NA schema.sql en fase2.sql. Je kunt het veilig vaker uitvoeren.
--
-- LET OP: dit bestand vervangt de functie verwerk_betaald() uit fase2.sql.
-- Voer je fase2.sql ooit opnieuw uit, voer daarna ook dit bestand weer uit.
-- =====================================================================


-- ---------------------------------------------------------------------
-- Tijdstempels voor de werklijst:
--   betaald_op  → "hoe lang wacht deze order al op levering" (en urgent na 24 uur)
--   geleverd_op → "recent geleverd" sorteren
-- ---------------------------------------------------------------------

alter table orders add column if not exists betaald_op  timestamptz;
alter table orders add column if not exists geleverd_op timestamptz;

-- Bestaande orders van vóór deze kolommen: beste schatting is het aanmaakmoment.
update orders set betaald_op = aangemaakt_op
where status in ('betaald', 'geleverd', 'terugbetaald') and betaald_op is null;

update orders set geleverd_op = aangemaakt_op
where status = 'geleverd' and geleverd_op is null;

create index if not exists orders_status_idx on orders (status);


-- ---------------------------------------------------------------------
-- verwerk_betaald(order_id): zelfde als in fase2.sql, maar vult nu ook
-- betaald_op. (Zie fase2.sql voor de volledige uitleg.)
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

  update orders set status = 'betaald', betaald_op = now() where id = p_order_id;

  return jsonb_build_object('resultaat', 'betaald', 'missende_tickets', v_missend);
end;
$$;

revoke execute on function verwerk_betaald(uuid) from public, anon, authenticated;
grant  execute on function verwerk_betaald(uuid) to service_role;

notify pgrst, 'reload schema';
