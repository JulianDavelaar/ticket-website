<script>
	// Layout van de winkel (alles in de map `(shop)`).
	// De haakjes maken er een "routegroep" van: ze tellen niet mee in de URL.
	// De admin (src/routes/admin) heeft een eigen layout zonder winkelheader.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { WHATSAPP_NUMMER } from '$app/env/public';
	import Disclaimer from '#lib/Disclaimer.svelte';
	import WhatsAppKnop from '#lib/WhatsAppKnop.svelte';
	import { WINKELGEGEVENS as w } from '#lib/winkelgegevens.js';
	import { startAnalytics } from '#lib/analytics.js';

	let { data, children } = $props();

	// Vercel Web Analytics: alleen in de winkel, alleen in de browser (zie src/lib/analytics.js)
	onMount(startAnalytics);

	const navigatie = [
		{ href: '/tickets', tekst: 'Tickets' },
		{ href: '/hoe-het-werkt', tekst: 'Hoe het werkt' },
		{ href: '/aanvragen', tekst: 'Aanvragen' }
	];
	const isHuidig = (href) => page.url.pathname === href || page.url.pathname.startsWith(href + '/');
</script>

<div class="shop">
	<a class="naar-inhoud" href="#inhoud">Naar de inhoud</a>

	<header class="site-header">
		<div class="container header-inhoud">
			<!-- Logo-plek: vervang de tekst door <img src="/logo.svg" alt="{w.winkelnaam}" height="32"> -->
			<a href="/" class="logo">{w.winkelnaam}</a>

			<nav class="hoofdnav" aria-label="Hoofdmenu">
				{#each navigatie as item (item.href)}
					<a href={item.href} aria-current={isHuidig(item.href) ? 'page' : undefined}>{item.tekst}</a>
				{/each}
			</nav>

			<a
				href="/winkelwagen"
				class="winkelwagen-link"
				aria-current={isHuidig('/winkelwagen') ? 'page' : undefined}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 11h11L21 7H6.2" /><circle cx="9" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /></svg>
				<span>Winkelwagen</span>
				{#if data.aantalInWinkelwagen > 0}
					<span class="teller" aria-label="{data.aantalInWinkelwagen} ticket(s)">{data.aantalInWinkelwagen}</span>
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
			<section>
				<h2>{w.winkelnaam}</h2>
				<Disclaimer />
			</section>

			<section>
				<h2>Contact</h2>
				<ul class="footer-lijst">
					<li><a href="mailto:{data.contactEmail}">{data.contactEmail}</a></li>
					{#if WHATSAPP_NUMMER}
						<li><a href="https://wa.me/{WHATSAPP_NUMMER}" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
					{/if}
					<li><a href="/contact">Alle contactgegevens</a></li>
				</ul>
			</section>

			<section>
				<h2>Informatie</h2>
				<ul class="footer-lijst">
					<li><a href="/hoe-het-werkt">Hoe het werkt</a></li>
					<li><a href="/aanvragen">Tickets aanvragen</a></li>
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

	<!-- Op /winkelwagen niet zwevend op mobiel: daar staat een gewone link onder "Afrekenen". -->
	<WhatsAppKnop verbergOpMobiel={isHuidig('/winkelwagen')} />
</div>
