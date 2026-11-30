<!--
	Vertrouwensbalk onder de hero. Alleen claims die echt kloppen:
	- betaalmethode via Mollie: zo werkt het afrekenen.
	- Geld terug als we niet kunnen leveren: zo werkt de refund in de admin. Zorg dat
	  /voorwaarden en /retour hetzelfde zeggen!
	- KvK-geregistreerd: verschijnt pas als kvkNummer in bedrijfsgegevens.js is ingevuld.
	- WhatsApp: verschijnt pas als whatsappNummer in bedrijfsgegevens.js is ingevuld.
-->
<script>
	import { BEDRIJFSGEGEVENS as w, ingevuld, whatsappLink } from '#lib/bedrijfsgegevens.js';

	const kvkIngevuld = ingevuld(w.kvkNummer);
</script>

<ul class="vertrouwensbalk" aria-label="Waarom bij ons">
	<li>
		<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
		<span>Veilig betalen met <strong>{w.betaalmethode}</strong> via Mollie</span>
	</li>
	<li>
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2" /><path d="M4 4v4h4" /></svg>
		<span><a href="/retour">Geld terug</a> als we niet kunnen leveren</span>
	</li>
	{#if kvkIngevuld}
		<li>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V8l8-4 8 4v12" /><path d="M9 20v-6h6v6" /></svg>
			<span>KvK-geregistreerd ({w.kvkNummer})</span>
		</li>
	{/if}
	{#if whatsappLink()}
		<li>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.5-4A8 8 0 1 1 9 19.3z" /></svg>
			<span>Vragen? <strong>WhatsApp</strong> ons</span>
		</li>
	{/if}
</ul>
