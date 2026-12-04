-- =====================================================================
-- Ticketmaatje – fase 12: zittende events
-- =====================================================================
-- Voer dit uit NA fase11.sql (Supabase → SQL Editor → New query → Run).
-- Mag vaker uitgevoerd worden.
--
-- events.zittend: true = een event met stoelen (theater, zaal met rijen).
-- Alleen dan stelt de admin ticketsoorten als "Rij 3, stoel 12" voor.
-- Standaard uit (staand event of festival).
--
-- Alleen de EERSTE keer: events die al tickets met rij/stoel/zitplaats/balkon
-- hebben, worden meteen als zittend gemarkeerd. Daarna verandert dit bestand
-- niets meer aan wat je in de admin hebt ingesteld.

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'events' and column_name = 'zittend'
  ) then
    alter table events add column zittend boolean not null default false;

    update events e
    set zittend = true
    where exists (
      select 1 from tickets t
      where t.event_id = e.id
        and t.soort ~* '(rij|stoel|zitplaats|balkon)'
    );
  end if;
end;
$$;

notify pgrst, 'reload schema';
