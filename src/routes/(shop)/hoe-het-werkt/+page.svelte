<!--
	/hoe-het-werkt – het verhaal in vijf korte stappen, gecentreerd.
	Alles wat hier staat, klopt met /voorwaarden (levering per mail, geld terug als
	we niet kunnen leveren) en src/lib/bedrijfsgegevens.js.
-->
<script>
	import Seo from '#lib/Seo.svelte';
	import Strepen from '#lib/Strepen.svelte';
	import { BEDRIJFSGEGEVENS as w, ingevuld, whatsappLink } from '#lib/bedrijfsgegevens.js';

	const whatsapp = whatsappLink('Hoi, ik heb een vraag over ');
</script>

<Seo
	titel="Hoe werkt {w.handelsnaam}? Zo koop je je tickets"
	omschrijving="Zo werkt {w.handelsnaam}: kies je ticket, betaal veilig met {w.betaalmethode} en ontvang je tickets per mail, {w.levertijd}. Vragen? We zijn {w.bereikbaarheid} bereikbaar."
/>

<div class="gecentreerd">
	<div class="paginakop">
		<Strepen hoek="rechtsboven" class="strepen-klein" />
		<h1>Hoe het werkt</h1>
		<p class="inleiding">
			Uitverkocht? Wij kijken in ons netwerk of er nog een plekje is. Zo simpel gaat het.
		</p>
		{#if ingevuld(w.introductie)}<p>{w.introductie}</p>{/if}
	</div>

	<ol class="verhaal">
		<li>
			<span class="verhaal-icoon" aria-hidden="true">
				<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></svg>
			</span>
			<h2>Zoek je event</h2>
			<p>Kijk tussen de <a href="/tickets">beschikbare tickets</a> en kies je dag en soort ticket.</p>
		</li>
		<li>
			<span class="verhaal-icoon" aria-hidden="true">
				<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11h11L21 7H6.2" /><circle cx="9" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /></svg>
			</span>
			<h2>In je winkelwagen</h2>
			<p>Eén tik en je ticket staat klaar. Je winkelwagen blijft een halfuur voor je bewaard.</p>
		</li>
		<li>
			<span class="verhaal-icoon" aria-hidden="true">
				<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
			</span>
			<h2>Veilig betalen</h2>
			<p>Je betaalt met {w.betaalmethode} via Mollie. Terwijl je betaalt, houden we je tickets voor je vast.</p>
		</li>
		<li>
			<span class="verhaal-icoon" aria-hidden="true">
				<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
			</span>
			<h2>Tickets in je mail</h2>
			<p>
				Je krijgt meteen een bevestiging. Daarna sturen we je tickets zelf naar je mail, meestal binnen
				{w.levertijd}.
			</p>
		</li>
		<li>
			<span class="verhaal-icoon" aria-hidden="true">
				<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 3-6.2" /><path d="M4 4v4h4" /></svg>
			</span>
			<h2>Lukt het niet? Geld terug</h2>
			<p>
				Kunnen we je ticket toch niet leveren, dan krijg je je geld terug. Zie
				<a href="/voorwaarden#niet-leverbaar">de voorwaarden</a>.
			</p>
		</li>
	</ol>

	<div class="knoppenrij">
		<a href="/tickets" class="knop knop-kopen">Bekijk de tickets</a>
		{#if whatsapp}
			<a href={whatsapp} class="knop knop-rustig" target="_blank" rel="noopener noreferrer">Vraag het via WhatsApp</a>
		{:else}
			<a href="/contact" class="knop knop-rustig">Neem contact op</a>
		{/if}
	</div>

	<p class="klein zacht">Meer vragen? Kijk bij de <a href="/faq">veelgestelde vragen</a>.</p>
</div>

<!--
	NOG IN TE VULLEN OP DEZE PAGINA (/hoe-het-werkt):
	- In src/lib/bedrijfsgegevens.js: introductie (verschijnt pas als hij is ingevuld), whatsappNummer
	Laat nakijken: "geld terug als we niet kunnen leveren" moet overeenkomen met /voorwaarden en /retour.
-->
