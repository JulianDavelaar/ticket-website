-- =====================================================================
-- Ticket-doorverkoop – fase 4: refunds
-- Voer dit uit NA schema.sql, fase2.sql en fase3.sql. Je kunt het veilig
-- vaker uitvoeren.
-- =====================================================================


-- ---------------------------------------------------------------------
-- Velden. mollie_refund_id, refund_reden en de status 'vervallen' had je al
-- toegevoegd; "if not exists" maakt dit bestand ook bruikbaar op een verse
-- database. terugbetaald_op is nieuw: nodig om "laatste 20 terugbetaald" te sorteren.
-- ---------------------------------------------------------------------

alter table orders add column if not exists mollie_refund_id text;
alter table orders add column if not exists refund_reden     text;
alter table orders add column if not exists terugbetaald_op  timestamptz;

-- Toegestane redenen (de app gebruikt deze codes; de tekst staat in src/lib/refunds.js)
alter table orders drop constraint if exists orders_refund_reden_check;
alter table orders add constraint orders_refund_reden_check
  check (refund_reden is null or refund_reden in ('niet_verkregen', 'koper_zag_af'));

-- Ticketstatus inclusief 'vervallen' (zelfde naam als de constraint uit schema.sql).
alter table tickets drop constraint if exists tickets_status_check;
alter table tickets add constraint tickets_status_check
  check (status in ('beschikbaar', 'gereserveerd', 'verkocht', 'vervallen'));


-- ---------------------------------------------------------------------
-- verwerk_refund(order_id, refund_id, reden)
-- Wordt aangeroepen NADAT Mollie de refund heeft geaccepteerd.
-- In één transactie:
--   - refund-id, reden en tijdstip opslaan, order op 'terugbetaald'
--   - tickets van DEZE order:
--       'niet_verkregen' → 'vervallen'   (we hadden het ticket nooit echt)
--       'koper_zag_af'   → 'beschikbaar' (weer te koop)
--
-- Controleert opnieuw (met de order vergrendeld) dat de order 'betaald' of
-- 'geleverd' is en nog geen refund heeft.
--
-- Geeft JSON terug:
--   { "resultaat": "terugbetaald", "tickets": 1 }
--   { "resultaat": "niet_toegestaan", "status": "...", "mollie_refund_id": "..." }
--   { "resultaat": "onbekende_order" }
-- ---------------------------------------------------------------------

create or replace function verwerk_refund(p_order_id uuid, p_refund_id text, p_reden text)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_status    text;
  v_refund_id text;
  v_aantal    integer;
begin
  if p_reden is null or p_reden not in ('niet_verkregen', 'koper_zag_af') then
    raise exception 'Onbekende refund-reden: %', p_reden;
  end if;

  if p_refund_id is null or p_refund_id = '' then
    raise exception 'Geen refund-id opgegeven';
  end if;

  select status, mollie_refund_id into v_status, v_refund_id
  from orders where id = p_order_id
  for update;

  if v_status is null then
    return jsonb_build_object('resultaat', 'onbekende_order');
  end if;

  if v_status not in ('betaald', 'geleverd') or v_refund_id is not null then
    return jsonb_build_object(
      'resultaat', 'niet_toegestaan',
      'status', v_status,
      'mollie_refund_id', v_refund_id
    );
  end if;

  update orders
  set status = 'terugbetaald',
      mollie_refund_id = p_refund_id,
      refund_reden = p_reden,
      terugbetaald_op = now()
  where id = p_order_id;

  -- Alleen tickets die echt bij deze order horen (zie fase2.sql: na een late
  -- betaling kan een ticket al aan iemand anders gegeven zijn).
  if p_reden = 'niet_verkregen' then
    update tickets
    set status = 'vervallen', gereserveerd_tot = null
    where order_id = p_order_id and status = 'verkocht';
  else
    update tickets
    set status = 'beschikbaar', gereserveerd_tot = null, order_id = null
    where order_id = p_order_id and status = 'verkocht';
  end if;

  get diagnostics v_aantal = row_count;

  return jsonb_build_object('resultaat', 'terugbetaald', 'tickets', v_aantal);
end;
$$;

revoke execute on function verwerk_refund(uuid, text, text) from public, anon, authenticated;
grant  execute on function verwerk_refund(uuid, text, text) to service_role;

notify pgrst, 'reload schema';
