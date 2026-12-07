-- =====================================================================
-- Ticketmaatje – fase 14: SEO-teksten per event (voor "Nieuw event met AI")
-- =====================================================================
-- Voer dit uit NA fase13.sql en VÓÓRDAT de nieuwe code live gaat
-- (Supabase → SQL Editor → New query → plak dit hele bestand → Run).
-- Mag vaker uitgevoerd worden.
--
-- events.seo_titel         titel in Google en in het tabblad (max. 70 tekens)
-- events.seo_beschrijving  het grijze tekstje onder de titel in Google (max. 160 tekens)
-- Beide optioneel: leeg = de site maakt ze zelf uit de naam en de beschrijving.

alter table events add column if not exists seo_titel text;
alter table events add column if not exists seo_beschrijving text;

notify pgrst, 'reload schema';
