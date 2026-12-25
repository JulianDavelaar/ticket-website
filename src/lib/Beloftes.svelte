<!--
	Waarom bij ons: op de homepage en op de eventpagina. Alleen wat echt klopt:
	- Tickets per mail: zo leveren we (zie /voorwaarden, artikel 4).
	- Betaalmethode: zo werkt het afrekenen via Mollie.
	- Geld terug als we niet kunnen leveren: staat in /voorwaarden, artikel 5.
	  Pas je dat artikel aan, controleer dan deze tekst.
	- WhatsApp en KvK: alleen als ze in bedrijfsgegevens.js zijn ingevuld.
-->
<script>
	import { BEDRIJFSGEGEVENS as w, ingevuld, whatsappLink } from '#lib/bedrijfsgegevens.js';

	const beloftes = [
		{
			titel: `Veilig betalen met ${w.betaalmethode}`,
			tekst: 'Via de beveiligde betaalpagina van Mollie.',
			icoon: 'M7 10h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 10V7a4 4 0 0 1 8 0v3'
		},
		{
			titel: 'Snel je tickets in je mail',
			tekst: `Je ontvangt ze ${w.levertijd}.`,
			icoon: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 7l9 6 9-6'
		},
		{
			titel: 'Geld terug',
			tekst: 'Kunnen we je ticket niet leveren, dan krijg je je geld terug.',
			icoon: 'M4 12a8 8 0 1 0 3-6.2M4 4v4h4'
		},
		whatsappLink() && {
			titel: 'Vragen? App ons',
			tekst: 'Stuur ons een bericht via WhatsApp.',
			icoon: 'M4 20l1.5-4A8 8 0 1 1 9 19.3zM9 10h6M9 13h4',
			link: whatsappLink('Hoi, ik heb een vraag over ')
		},
		ingevuld(w.kvkNummer) && {
			titel: 'Geregistreerd bedrijf',
			tekst: `${w.bedrijfsnaam}, KvK ${w.kvkNummer}.`,
			icoon: 'M4 20V8l8-4 8 4v12M9 20v-6h6v6'
		}
	].filter(Boolean);
</script>

<ul class="beloftes">
	{#each beloftes as { titel, tekst, icoon, link } (titel)}
		<li>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d={icoon} /></svg>
			<div>
				<strong>
					{#if link}<a href={link} target="_blank" rel="noopener noreferrer">{titel}</a>{:else}{titel}{/if}
				</strong>
				{tekst}
			</div>
		</li>
	{/each}
</ul>
