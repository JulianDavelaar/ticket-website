-- =====================================================================
-- Ticketmaatje – fase 15: events handmatig uitlichten
-- =====================================================================
-- Voer dit uit NA fase14.sql (Supabase → SQL Editor → New query → Run).
-- Mag vaker uitgevoerd worden.
--
-- events.uitgelicht: true = het event staat op /tickets bovenaan bij "Uitgelicht".
-- Aangevinkte events gaan voor; de overige plekken vult de site zelf aan met
-- de events met de meeste beschikbare tickets. Standaard uit.

alter table events add column if not exists uitgelicht boolean not null default false;

notify pgrst, 'reload schema';
