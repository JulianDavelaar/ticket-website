-- =====================================================================
-- Ticket-doorverkoop – fase 6: bevestigingsmail
-- Voer dit uit NA de eerdere bestanden. Je kunt het veilig vaker uitvoeren.
-- =====================================================================

-- Wanneer is de bevestigingsmail verstuurd? Leeg = nog niet (of mislukt).
-- De app vult dit pas NA een geslaagde verzending.
alter table orders add column if not exists email_verzonden_op timestamptz;

notify pgrst, 'reload schema';
