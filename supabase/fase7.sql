-- =====================================================================
-- Ticket-doorverkoop – fase 7: aanvragen en nieuwsbrief
-- Voer dit uit NA de eerdere bestanden. Je kunt het veilig vaker uitvoeren.
-- =====================================================================


-- ---------------------------------------------------------------------
-- Aanvragen: "kunnen jullie tickets regelen voor …?" via /aanvragen
-- ---------------------------------------------------------------------

create table if not exists aanvragen (
  id              uuid primary key default gen_random_uuid(),
  event_naam      text not null check (char_length(event_naam) between 2 and 200),
  datum           date not null,
  aantal          integer not null check (aantal between 1 and 20),
  email           text not null check (char_length(email) <= 254),
  telefoon        text check (telefoon is null or char_length(telefoon) <= 30),
  status          text not null default 'nieuw' check (status in ('nieuw', 'afgehandeld')),
  aangemaakt_op   timestamptz not null default now(),
  afgehandeld_op  timestamptz
);

create index if not exists aanvragen_status_idx on aanvragen (status, aangemaakt_op desc);

alter table aanvragen enable row level security;


-- ---------------------------------------------------------------------
-- Nieuwsbrief: aanmeldingen met double opt-in en toestemming per kanaal
--
-- Actief = bevestigd_op gevuld én uitgeschreven_op leeg.
-- Per kanaal staat het tijdstip waarop toestemming is gegeven (leeg = geen toestemming).
-- ---------------------------------------------------------------------

create table if not exists nieuwsbrief (
  id                       uuid primary key default gen_random_uuid(),
  email                    text not null check (char_length(email) <= 254),  -- altijd in kleine letters
  telefoon                 text check (telefoon is null or char_length(telefoon) <= 30),
  toestemming_mail_op      timestamptz,   -- vinkje "per e-mail"
  toestemming_whatsapp_op  timestamptz,   -- vinkje "per WhatsApp/sms"
  bevestig_token           text not null, -- zit in de link in de bevestigingsmail
  uitschrijf_token         text not null, -- zit in elke uitschrijflink
  bevestigingsmail_op      timestamptz,   -- laatste bevestigingsmail (tegen mailbommen)
  bevestigd_op             timestamptz,   -- double opt-in voltooid
  uitgeschreven_op         timestamptz,
  aangemaakt_op            timestamptz not null default now(),
  check (toestemming_mail_op is not null or toestemming_whatsapp_op is not null),
  check (toestemming_whatsapp_op is null or telefoon is not null)
);

create unique index if not exists nieuwsbrief_email_uniek on nieuwsbrief (lower(email));
create unique index if not exists nieuwsbrief_bevestig_token_uniek on nieuwsbrief (bevestig_token);
create unique index if not exists nieuwsbrief_uitschrijf_token_uniek on nieuwsbrief (uitschrijf_token);

alter table nieuwsbrief enable row level security;

notify pgrst, 'reload schema';
