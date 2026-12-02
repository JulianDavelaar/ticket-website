-- =====================================================================
-- Ticketmaatje – fase 11: "geleverd"-mail
-- =====================================================================
-- Voer dit uit NA fase10.sql (Supabase → SQL Editor → New query → Run).
-- Mag vaker uitgevoerd worden.
--
-- orders.geleverd_mail_op: wanneer de mail "Je tickets zijn verstuurd"
-- (met de Trustpilot-knop) is verstuurd. Leeg = nog niet verstuurd.
-- Zo krijgt niemand die mail twee keer, ook niet bij een dubbele klik.

alter table orders add column if not exists geleverd_mail_op timestamptz;

notify pgrst, 'reload schema';
