<script>
	import { WINKELGEGEVENS as w } from '#lib/winkelgegevens.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>Privacyverklaring · {w.winkelnaam}</title>
</svelte:head>

<article class="infopagina">
	<h1>Privacyverklaring</h1>

	<p class="placeholder-uitleg">
		[[CONCEPT – deze pagina bevat alleen de opbouw en een feitelijke beschrijving van wat de site
		doet. Laat de definitieve tekst nakijken en verwijder dan dit blok]]
	</p>

	<p>Versie: [[DATUM VAN DEZE VERSIE]]</p>

	<h2>Wie is verantwoordelijk?</h2>
	<p>
		{w.bedrijfsnaam}, {w.adres}, {w.postcodeEnPlaats} (KvK {w.kvkNummer}). Contact over privacy:
		<a href="mailto:{data.contactEmail}">{data.contactEmail}</a>.
	</p>

	<h2>Welke gegevens bewaren we?</h2>
	<ul>
		<li>Je <strong>e-mailadres</strong>, dat je opgeeft bij het afrekenen.</li>
		<li>
			Je <strong>bestelgegevens</strong>: welke tickets, het bedrag, de status van de bestelling
			(open, betaald, geleverd, terugbetaald) en de tijdstippen daarvan.
		</li>
		<li>
			Een <strong>betaalkenmerk van Mollie</strong>. Je bank- of kaartgegevens zien en bewaren wij
			niet; die gaan rechtstreeks naar Mollie.
		</li>
		<li>
			Bij een <strong>aanvraag</strong> (<a href="/aanvragen">/aanvragen</a>): het event, de datum,
			het aantal tickets, je e-mailadres en, als je dat invult, je telefoonnummer.
		</li>
		<li>
			Bij een <strong>aanmelding voor de nieuwsbrief</strong>: je e-mailadres, je telefoonnummer
			(als je dat invult), per kanaal (e-mail, WhatsApp/sms) het moment waarop je toestemming gaf,
			en wanneer je je aanmelding bevestigde of je uitschreef.
		</li>
	</ul>
	<p>[[AANVULLEN als je meer gegevens verwerkt, bv. naam of telefoonnummer bij contact per mail]]</p>

	<h2>Waarvoor gebruiken we ze?</h2>
	<ul>
		<li>Om je bestelling te verwerken en je tickets per e-mail te leveren.</li>
		<li>Om je een bevestiging van je betaling te sturen.</li>
		<li>Om een terugbetaling uit te voeren als dat nodig is.</li>
		<li>Om op je aanvraag te reageren.</li>
		<li>
			Om je de nieuwsbrief te sturen, alleen via de kanalen waarvoor je toestemming gaf. Je kunt je
			altijd uitschrijven via de link in elke mail.
		</li>
		<li>[[ANDERE DOELEN, bv. administratie]]</li>
	</ul>
	<p>[[NIEUWSBRIEF: hoe lang je aanmeldgegevens bewaart na uitschrijven]]</p>
	<p>[[GRONDSLAG voor de verwerking]]</p>

	<h2>Hoe lang bewaren we ze?</h2>
	<p>[[BEWAARTERMIJN – laat nakijken, o.a. in verband met de fiscale bewaarplicht]]</p>

	<h2>Wie verwerkt gegevens voor ons?</h2>
	<p>We gebruiken deze dienstverleners (verwerkers):</p>
	<ul>
		<li><strong>Supabase</strong>: database waarin bestellingen en e-mailadressen staan. [[VESTIGINGSLAND / REGIO VAN DE DATABASE]]</li>
		<li><strong>Mollie</strong>: verwerkt de betalingen. [[VERWIJZING NAAR PRIVACYVERKLARING MOLLIE]]</li>
		<li><strong>Resend</strong>: verstuurt de bevestigingsmail en ziet daardoor je e-mailadres en bestelgegevens. [[VESTIGINGSLAND]]</li>
		<li><strong>Vercel</strong>: host de website en verwerkt daarbij technische gegevens zoals IP-adressen. [[VESTIGINGSLAND]]</li>
	</ul>
	<p>
		Neem je contact op via <strong>WhatsApp</strong>, dan verloopt dat gesprek via WhatsApp (Meta) en
		gelden ook hun voorwaarden. [[WHATSAPP: rol van Meta en verwijzing naar hun privacybeleid]]
	</p>
	<p>[[VERWERKERSOVEREENKOMSTEN en eventuele doorgifte buiten de EU]]</p>

	<h2>Cookies</h2>
	<p>
		Deze site gebruikt alleen functionele cookies: <code>winkelwagen</code> (welke tickets in je
		winkelwagen zitten, 30 minuten geldig) en, alleen voor beheerders, <code>admin_sessie</code>.
		Er worden geen tracking- of advertentiecookies geplaatst.
	</p>
	<h2>Bezoekersstatistieken</h2>
	<p>
		Om te zien hoeveel bezoekers de site heeft en welke pagina's ze bekijken, gebruiken we
		<strong>Vercel Web Analytics</strong>. Dat werkt zonder cookies. Persoonlijke kenmerken in
		adressen van pagina's (zoals ordernummers en de codes in nieuwsbrieflinks) halen we eruit
		voordat er iets wordt verstuurd. [[STATISTIEKEN: laat nakijken hoe je dit omschrijft, en
		verwijs naar de privacyinformatie van Vercel]]
	</p>
	<p>[[COOKIETEKST – laat nakijken]]</p>

	<h2>Inzage, correctie en verwijdering</h2>
	<p>
		Wil je weten welke gegevens we van je hebben, of wil je ze laten corrigeren of verwijderen? Mail
		dan naar <a href="mailto:{data.contactEmail}">{data.contactEmail}</a> en vermeld je ordernummer.
		[[REACTIETERMIJN EN UITZONDERINGEN, bv. gegevens die we wettelijk moeten bewaren]]
	</p>
	<p>[[KLACHT BIJ DE AUTORITEIT PERSOONSGEGEVENS]]</p>
</article>

<!--
	NOG IN TE VULLEN OP DEZE PAGINA (/privacy) — laat de tekst nakijken:
	- In src/lib/winkelgegevens.js: [[BEDRIJFSNAAM]], [[ADRES]], [[POSTCODE EN PLAATS]], [[KVK-NUMMER]]
	- [[DATUM VAN DEZE VERSIE]]
	- [[AANVULLEN]] als je meer gegevens verwerkt
	- [[ANDERE DOELEN]]
	- [[GRONDSLAG]]
	- [[BEWAARTERMIJN]] (fiscale bewaarplicht)
	- [[VESTIGINGSLAND / REGIO]] van Supabase, Resend en Vercel
	- [[VERWIJZING NAAR PRIVACYVERKLARING MOLLIE]]
	- [[VERWERKERSOVEREENKOMSTEN]] en doorgifte buiten de EU
	- [[COOKIETEKST]]
	- [[REACTIETERMIJN EN UITZONDERINGEN]] bij verwijderverzoeken
	- [[KLACHT BIJ DE AUTORITEIT PERSOONSGEGEVENS]]
	- [[NIEUWSBRIEF: hoe lang je aanmeldgegevens bewaart na uitschrijven]]
	- [[WHATSAPP: rol van Meta en verwijzing naar hun privacybeleid]]
	- [[STATISTIEKEN: omschrijving Vercel Web Analytics + verwijzing naar Vercel]]
	- [[CONCEPT]]-blok bovenaan weghalen
	Feitelijk (klopt met de code): e-mailadres, bestelgegevens en Mollie-kenmerk worden bewaard;
	bij aanvragen: event, datum, aantal, e-mail, telefoon; bij de nieuwsbrief: e-mail, telefoon,
	toestemming per kanaal met tijdstip, bevestigd/uitgeschreven;
	cookies alleen winkelwagen (30 min) en admin_sessie; verwerkers Supabase, Mollie, Resend, Vercel.
-->
