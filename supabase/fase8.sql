-- =====================================================================
-- Ticketmaatje – fase 8: leesbaar ordernummer
-- Voer dit uit NA de eerdere bestanden. Je kunt het veilig vaker uitvoeren.
--
-- LET OP: dit bestand vervangt reserveer_tickets() uit fase2.sql.
-- Voer je fase2.sql ooit opnieuw uit, voer daarna ook dit bestand weer uit.
--
-- Het uuid (orders.id) blijft het interne id, en ook de URL van /bedankt.
-- Het ordernummer (bv. TM-7K3Q9X) is alleen om te tonen en te noemen: het is
-- kort en dus te raden, dus je kunt er bewust GEEN order mee openen.
-- =====================================================================


-- ---------------------------------------------------------------------
-- genereer_ordernummer(): "TM-" + 6 willekeurige tekens.
-- Alleen hoofdletters en cijfers, zonder verwarrende tekens (0/O, 1/I/L):
-- 31 mogelijke tekens, dus ruim 887 miljoen combinaties.
-- Willekeurig, NIET oplopend: zo kan niemand zien hoeveel orders er zijn.
-- De willekeur komt uit gen_random_uuid() (cryptografisch random).
-- ---------------------------------------------------------------------

create or replace function genereer_ordernummer()
returns text
language plpgsql
volatile
set search_path = public
as $$
declare
  tekens    constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  bytes     bytea := uuid_send(gen_random_uuid());
  resultaat text := 'TM-';
begin
  -- De eerste 6 bytes van een v4-uuid zijn volledig willekeurig.
  for i in 0..5 loop
    resultaat := resultaat || substr(tekens, 1 + (get_byte(bytes, i) % 31), 1);
  end loop;
  return resultaat;
end;
$$;


-- ---------------------------------------------------------------------
-- Kolom orders.ordernummer: uniek en verplicht. Bestaande orders krijgen
-- er nu een; bij een (zeer onwaarschijnlijke) botsing wordt het opnieuw geprobeerd.
-- ---------------------------------------------------------------------

alter table orders add column if not exists ordernummer text;

create unique index if not exists orders_ordernummer_uniek on orders (ordernummer);

do $$
declare
  r record;
begin
  for r in select id from orders where ordernummer is null loop
    loop
      begin
        update orders set ordernummer = genereer_ordernummer() where id = r.id;
        exit;
      exception when unique_violation then
        -- botsing met een bestaand nummer: gewoon opnieuw
      end;
    end loop;
  end loop;
end;
$$;

-- Elke nieuwe order krijgt er automatisch een, ook buiten reserveer_tickets() om.
alter table orders alter column ordernummer set default genereer_ordernummer();
alter table orders alter column ordernummer set not null;

alter table orders drop constraint if exists orders_ordernummer_formaat;
alter table orders add constraint orders_ordernummer_formaat
  check (ordernummer ~ '^TM-[2-9A-HJKMNP-Z]{6}$');


-- ---------------------------------------------------------------------
-- reserveer_tickets(): zelfde als in fase2.sql, maar
--   - maakt de order aan met een ordernummer (standaardwaarde van de kolom),
--     en probeert het bij een botsing opnieuw (max. 5 keer);
--   - geeft het ordernummer terug.
-- (Zie fase2.sql voor de volledige uitleg.)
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

revoke execute on function genereer_ordernummer()           from public, anon, authenticated;
grant  execute on function genereer_ordernummer()           to service_role;
revoke execute on function reserveer_tickets(uuid[], text)  from public, anon, authenticated;
grant  execute on function reserveer_tickets(uuid[], text)  to service_role;

notify pgrst, 'reload schema';
