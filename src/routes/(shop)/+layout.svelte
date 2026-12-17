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

	const navigatie = [
		{ href: '/', tekst: 'Home' },
		{ href: '/tickets', tekst: 'Tickets' },
		{ href: '/hoe-het-werkt', tekst: 'Hoe het werkt' },
		{ href: '/aanvragen', tekst: 'Ticket aanvragen' },
		{ href: '/tickets-verkopen', tekst: 'Verkopen' },
		{ href: '/faq', tekst: 'FAQ' },
		{ href: '/contact', tekst: 'Contact' }
	];
	// De homepage telt alleen als "huidige pagina" als je er echt op staat: elke URL begint
	// met '/', dus zonder deze uitzondering zou Home op elke pagina oplichten.
	const isHuidig = (href) =>
		href === '/'
			? page.url.pathname === '/'
			: page.url.pathname === href || page.url.pathname.startsWith(href + '/');

	// Menu op mobiel: uitklapbaar. Zonder JavaScript staat het menu gewoon open
	// (de klasse `met-menuknop` komt er pas bij als de pagina interactief is).
	let menuKnopActief = $state(false);
	let menuOpen = $state(false);
	onMount(() => (menuKnopActief = true));

	// Na het kiezen van een pagina gaat het menu weer dicht.
	$effect(() => {
		page.url.pathname;
		menuOpen = false;
	});

	function sluitMetEscape(event) {
		if (event.key === 'Escape' && menuOpen) {
			menuOpen = false;
			document.getElementById('menuknop')?.focus();
		}
	}

	const aantal = $derived(data.aantalInWinkelwagen);
</script>

<svelte:window onkeydown={sluitMetEscape} />

<svelte:head>
	<!-- Deelplaatje voor WhatsApp, Facebook, LinkedIn enz. (zie scripts/maak-afbeeldingen.mjs) -->
	<meta property="og:site_name" content={w.handelsnaam} />
	<!-- Titel, omschrijving, canonical en deelplaatje zet elke pagina zelf met <Seo> (src/lib/Seo.svelte) -->
	<meta property="og:locale" content="nl_NL" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="shop">
	<a class="naar-inhoud" href="#inhoud">Naar de inhoud</a>

	<header class="site-header" class:met-menuknop={menuKnopActief} class:menu-open={menuOpen}>
		<div class="container header-inhoud">
			<a href="/" class="logo">
				<span class="logo-rondje"><Logo /></span>
				<span class="logo-naam">{w.handelsnaam}</span>
			</a>

			{#if menuKnopActief}
				<button
					type="button"
					id="menuknop"
					class="menuknop"
					aria-expanded={menuOpen}
					aria-controls="hoofdnav"
					onclick={() => (menuOpen = !menuOpen)}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						{#if menuOpen}
							<path d="M6 6l12 12M18 6L6 18" />
						{:else}
							<path d="M4 7h16M4 12h16M4 17h16" />
						{/if}
					</svg>
					Menu
				</button>
			{/if}

			<nav class="hoofdnav" id="hoofdnav" aria-label="Hoofdmenu">
				<ul>
					{#each navigatie as item (item.href)}
						<li>
							<a href={item.href} aria-current={isHuidig(item.href) ? 'page' : undefined}>{item.tekst}</a>
						</li>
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
					<a href="/faq#geldigheid">Meer hierover</a>
				</p>
			</section>

			<section>
				<h2>Contact</h2>
				<ul class="footer-lijst">
					<li><a href="mailto:{w.email}">{w.email}</a></li>
					{#if whatsappLink()}
						<li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
					{/if}
					<li><a href="/contact">Alle contactgegevens</a></li>
				</ul>
			</section>

			<section>
				<h2>Informatie</h2>
				<ul class="footer-lijst">
					<li><a href="/hoe-het-werkt">Hoe het werkt</a></li>
					<li><a href="/faq">Veelgestelde vragen</a></li>
					<li><a href="/aanvragen">Ticket aanvragen</a></li>
					<li><a href="/tickets-verkopen">Tickets verkopen</a></li>
					<li><a href="/nieuwsbrief">Nieuwsbrief</a></li>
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
	<WhatsAppKnop verbergOpMobiel={isHuidig('/winkelwagen') || page.url.pathname.startsWith('/event/')} />

	<!-- Na 8 seconden of halverwege scrollen; max. één keer per 30 dagen (zie NieuwsbriefPopup.svelte).
	     Niet op eventpagina's en de winkelwagen: daar wil de bezoeker kopen, dan zit een popup in de weg. -->
	{#if !page.url.pathname.startsWith('/event/') && !isHuidig('/winkelwagen')}
		<NieuwsbriefPopup />
	{/if}
</div>
