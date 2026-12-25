<script>
	// Layout van de winkel (alles in de map `(shop)`).
	// De haakjes maken er een "routegroep" van: ze tellen niet mee in de URL.
	// De admin (src/routes/admin) heeft een eigen layout zonder winkelheader.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import Logo from '#lib/Logo.svelte';
	import WhatsAppKnop from '#lib/WhatsAppKnop.svelte';
	import NieuwsbriefPopup from '#lib/NieuwsbriefPopup.svelte';
	import { BEDRIJFSGEGEVENS as w, whatsappLink } from '#lib/bedrijfsgegevens.js';
	import { startAnalytics } from '#lib/analytics.js';

	let { data, children } = $props();

	// Vercel Web Analytics: alleen in de winkel, alleen in de browser (zie src/lib/analytics.js)
	onMount(startAnalytics);

	// Secties van de homepage (src/routes/(shop)/+page.svelte). Vanaf een andere pagina brengt
	// zo'n link je terug naar die plek op de homepage.
	const navigatie = [
		{ href: '/', tekst: 'Home' },
		{ href: '/#tickets', tekst: 'Tickets' },
		{ href: '/#aanvragen', tekst: 'Ticket aanvragen' },
		{ href: '/#verkopen', tekst: 'Verkopen' },
		{ href: '/#hoe-het-werkt', tekst: 'Hoe het werkt' },
		{ href: '/#faq', tekst: 'FAQ' },
		{ href: '/#contact', tekst: 'Contact' }
	];
	const isHuidig = (href) => page.url.pathname === href;
	const kooppagina = $derived(isHuidig('/winkelwagen') || page.url.pathname.startsWith('/event/'));

	const aantal = $derived(data.aantalInWinkelwagen);
</script>

<svelte:head>
	<!-- Deelplaatje voor WhatsApp, Facebook, LinkedIn enz. (zie scripts/maak-afbeeldingen.mjs) -->
	<meta property="og:site_name" content={w.handelsnaam} />
	<!-- Titel, omschrijving, canonical en deelplaatje zet elke pagina zelf met <Seo> (src/lib/Seo.svelte) -->
	<meta property="og:locale" content="nl_NL" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="shop">
	<a class="naar-inhoud" href="#inhoud">Naar de inhoud</a>

	<header class="site-header">
		<div class="container header-inhoud">
			<a href="/" class="logo">
				<span class="logo-rondje"><Logo /></span>
				<span class="logo-naam">{w.handelsnaam}</span>
			</a>

			<!-- Op een telefoon is het menu een popover: openen, sluiten (ook met Escape of een tik
			     ernaast) en de focus regelt de browser zelf. Op een groot scherm staat het er gewoon. -->
			<button type="button" class="menuknop" popovertarget="hoofdnav">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
				Menu
			</button>

			<nav class="hoofdnav" id="hoofdnav" popover aria-label="Hoofdmenu">
				<ul>
					{#each navigatie as { href, tekst } (href)}
						<li><a {href} onclick={(e) => e.currentTarget.closest('nav')?.hidePopover?.()}>{tekst}</a></li>
					{/each}
				</ul>
			</nav>

			<!-- Alleen een icoon. De naam ("Winkelwagen") en het aantal staan als verborgen
			     tekst in de link, zodat een schermlezer allebei voorleest. -->
			<a
				href="/winkelwagen"
				class="winkelwagen-link"
				aria-current={isHuidig('/winkelwagen') ? 'page' : undefined}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"
					><path d="M3 4h2l2.4 11h11L21 7H6.2" /><circle cx="9" cy="20" r="1.4" /><circle
						cx="17"
						cy="20"
						r="1.4"
					/></svg
				>
				<span class="visueel-verborgen">Winkelwagen</span>
				{#if aantal > 0}
					<span class="teller"
						>{aantal}<span class="visueel-verborgen">
							{aantal === 1 ? 'ticket' : 'tickets'}</span
						></span
					>
				{/if}
			</a>
		</div>
	</header>

	<main class="container" id="inhoud">
		{#if data.verwijderdUitWinkelwagen > 0}
			<p class="melding let-op" role="status">
				{data.verwijderdUitWinkelwagen === 1
					? '1 ticket in je winkelwagen is niet meer beschikbaar en is eruit gehaald.'
					: `${data.verwijderdUitWinkelwagen} tickets in je winkelwagen zijn niet meer beschikbaar en zijn eruit gehaald.`}
			</p>
		{/if}

		{@render children()}
	</main>

	<footer class="site-footer">
		<div class="container footer-raster">
			<section class="footer-merk">
				<a href="/" class="footer-logo">
					<Logo />
					<span>{w.handelsnaam}</span>
				</a>
				<p>{w.heroTekst}</p>
				<!-- Kort en rustig; de volledige uitleg staat in de voorwaarden en de FAQ. -->
				<p class="footer-disclaimer">
					Alle tickets worden doorverkocht; de organisator kan doorverkochte tickets ongeldig verklaren.
					<a href="/#geldigheid">Meer hierover</a>
				</p>
			</section>

			<section>
				<h2>Contact</h2>
				<ul class="footer-lijst">
					<li><a href="mailto:{w.email}">{w.email}</a></li>
					{#if whatsappLink()}
						<li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
					{/if}
					<li><a href="/#contact">Alle contactgegevens</a></li>
				</ul>
			</section>

			<section>
				<h2>Informatie</h2>
				<ul class="footer-lijst">
					<li><a href="/#hoe-het-werkt">Hoe het werkt</a></li>
					<li><a href="/#faq">Veelgestelde vragen</a></li>
					<li><a href="/#aanvragen">Ticket aanvragen</a></li>
					<li><a href="/tickets-verkopen">Tickets verkopen</a></li>
					<li><a href="/#nieuwsbrief">Nieuwsbrief</a></li>
				</ul>
			</section>

			<section>
				<h2>Voorwaarden</h2>
				<ul class="footer-lijst">
					<li><a href="/voorwaarden">Algemene voorwaarden</a></li>
					<li><a href="/retour">Herroeping en terugbetaling</a></li>
					<li><a href="/privacy">Privacyverklaring</a></li>
				</ul>
			</section>
		</div>

		<div class="container footer-onder">
			{w.bedrijfsnaam} · KvK {w.kvkNummer} · btw {w.btwNummer}
		</div>
	</footer>

	<!-- Op /winkelwagen en eventpagina's niet zwevend op mobiel: daar staat een gewone link bij de koopknop. -->
	<WhatsAppKnop verbergOpMobiel={kooppagina} />

	<!-- Na 8 seconden of halverwege scrollen; max. één keer per 30 dagen (zie NieuwsbriefPopup.svelte).
	     Niet op eventpagina's en de winkelwagen: daar wil de bezoeker kopen, dan zit een popup in de weg. -->
	{#if !kooppagina}
		<NieuwsbriefPopup />
	{/if}
</div>
