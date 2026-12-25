<script>
	import Seo from '#lib/Seo.svelte';
	import {
		BEDRIJFSGEGEVENS as w,
		postcodeEnPlaats,
		trustpilotReviewLink,
		trustpilotWidgetAan
	} from '#lib/bedrijfsgegevens.js';
</script>

<Seo
	titel="Privacyverklaring | {w.handelsnaam}"
	omschrijving="Welke gegevens {w.handelsnaam} verwerkt als je tickets bestelt of je aanmeldt voor de nieuwsbrief, waarom, en wat je rechten zijn."
/>

<article class="infopagina">
	<h1>Privacyverklaring</h1>

	<p class="placeholder-uitleg">
		[[CONCEPT – deze pagina bevat alleen de opbouw en een feitelijke beschrijving van wat de site
		doet. Laat de definitieve tekst nakijken en verwijder dan dit blok]]
	</p>

	<p>Versie: {w.versiePrivacy}</p>

	<h2>Wie is verantwoordelijk?</h2>
	<p>
		{w.bedrijfsnaam}, {w.adres}, {postcodeEnPlaats} (KvK {w.kvkNummer}). Contact over privacy:
		<a href="mailto:{w.email}">{w.email}</a>.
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
			Bij een <strong>aanvraag</strong> (<a href="/#aanvragen">Tickets aanvragen</a>): het event, de datum,
			het aantal tickets, je e-mailadres en, als je dat invult, je telefoonnummer.
		</li>
		<li>
			Als je <strong>tickets aanbiedt</strong> (<a href="/tickets-verkopen">Tickets verkopen</a>): het
			event, de datum, het aantal en soort tickets, je vraagprijs, je naam, je e-mailadres en, als je
			dat invult, je telefoonnummer en opmerking.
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
		<li>Om op je aanbod van tickets te reageren.</li>
		<li>
			Om je de nieuwsbrief te sturen, alleen via de kanalen waarvoor je toestemming gaf. Je kunt je
			altijd uitschrijven via de link in elke mail.
		</li>
		<li>[[ANDERE DOELEN, bv. administratie]]</li>
	</ul>
	<p>[[NIEUWSBRIEF: hoe lang je aanmeldgegevens bewaart na uitschrijven]]</p>
	<p>[[GRONDSLAG voor de verwerking]]</p>

	<h2>Hoe lang bewaren we ze?</h2>
	<p>{w.bewaartermijn}</p>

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
	{#if trustpilotWidgetAan()}
		<p>
			Op de homepage staat een widget van <strong>Trustpilot</strong> met onze reviews. Die wordt van de servers
			van Trustpilot geladen; Trustpilot ziet daardoor je IP-adres en kan cookies plaatsen.
			[[TRUSTPILOT: rol van Trustpilot, welke cookies, verwijzing naar hun privacybeleid – laat nakijken
			of hiervoor toestemming nodig is]]
		</p>
	{/if}
	{#if trustpilotReviewLink()}
		<p>
			Na levering vragen we iedere klant om een review op <strong>Trustpilot</strong>, via een link in de mail en
			op de bestelpagina. We geven daarbij geen gegevens aan Trustpilot door; dat gebeurt pas als je zelf op de
			link klikt en een review schrijft.
		</p>
	{/if}
	<p>[[VERWERKERSOVEREENKOMSTEN en eventuele doorgifte buiten de EU]]</p>

	<h2>Cookies</h2>
	<p>
		Deze site gebruikt alleen functionele cookies: <code>winkelwagen</code> (welke tickets in je
		winkelwagen zitten, 30 minuten geldig) en, alleen voor beheerders, <code>admin_sessie</code>.
		{#if !trustpilotWidgetAan()}Er worden geen tracking- of advertentiecookies geplaatst.{/if}
	</p>
	<p>
		Sluit je de nieuwsbriefpopup of meld je je aan, dan onthoudt je browser dat 30 dagen (in
		<code>localStorage</code>, niet in een cookie), zodat de popup niet steeds terugkomt. Er gaat daarbij niets
		naar ons toe.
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
		dan naar <a href="mailto:{w.email}">{w.email}</a> en vermeld je ordernummer.
		[[REACTIETERMIJN EN UITZONDERINGEN, bv. gegevens die we wettelijk moeten bewaren]]
	</p>
	<p>[[KLACHT BIJ DE AUTORITEIT PERSOONSGEGEVENS]]</p>
</article>

<!--
	NOG IN TE VULLEN OP DEZE PAGINA (/privacy) — laat de tekst nakijken:
	- In src/lib/bedrijfsgegevens.js: plaats, versiePrivacy, bewaartermijn
	- [[AANVULLEN]] als je meer gegevens verwerkt
	- [[ANDERE DOELEN]]
	- [[GRONDSLAG]]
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
	bij aanvragen: event, datum, aantal, e-mail, telefoon;
	bij aanbiedingen (/tickets-verkopen): event, datum, aantal, soort, vraagprijs, naam, e-mail, telefoon, opmerking; bij de nieuwsbrief: e-mail, telefoon,
	toestemming per kanaal met tijdstip, bevestigd/uitgeschreven;
	cookies alleen winkelwagen (30 min) en admin_sessie; verwerkers Supabase, Mollie, Resend, Vercel.
-->
