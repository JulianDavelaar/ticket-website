<!--
	Vier zekerheden op de eventpagina. Alleen wat echt klopt:
	- Tickets per mail: zo leveren we (zie /voorwaarden, artikel 4).
	- WhatsApp: alleen als whatsappNummer in bedrijfsgegevens.js is ingevuld.
	- Betaalmethode: zo werkt het afrekenen via Mollie.
	- Geld terug als we niet kunnen leveren: staat in /voorwaarden, artikel 5.
	  Pas je dat artikel aan, controleer dan deze tekst.
-->
<script>
	import { BEDRIJFSGEGEVENS as w, whatsappLink } from '#lib/bedrijfsgegevens.js';

	const whatsapp = whatsappLink('Hoi, ik heb een vraag over ');
</script>

<ul class="beloftes" aria-label="Waarom bij ons">
	<li>
		<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
		<span><strong>Snel je tickets in je mail</strong> meestal binnen {w.levertijd}</span>
	</li>
	{#if whatsapp}
		<li>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.5-4A8 8 0 1 1 9 19.3z" /><path d="M9 10h6M9 13h4" /></svg>
			<span
				><strong>Vragen?</strong>
				<a href={whatsapp} target="_blank" rel="noopener noreferrer">Direct via WhatsApp</a></span
			>
		</li>
	{/if}
	<li>
		<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
		<span><strong>Veilig betalen</strong> via {w.betaalmethode}</span>
	</li>
	<li>
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2" /><path d="M4 4v4h4" /></svg>
		<span><strong>Geld terug</strong> als we niet kunnen leveren</span>
	</li>
</ul>
