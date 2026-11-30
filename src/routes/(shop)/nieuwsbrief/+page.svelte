<script>
	import { enhance } from '$app/forms';
	import Honeypot from '#lib/Honeypot.svelte';
	import { BEDRIJFSGEGEVENS as w } from '#lib/bedrijfsgegevens.js';

	let { data, form } = $props();

	const fout = (veld) => form?.fouten?.[veld];
	// Standaard staat "per e-mail" aan; na een fout tonen we wat de bezoeker koos.
	const perMail = $derived(form?.waarden ? form.waarden.perMail : true);
	const perWhatsapp = $derived(form?.waarden?.perWhatsapp ?? false);
</script>

<svelte:head>
	<title>Nieuwsbrief · {w.handelsnaam}</title>
</svelte:head>

<article class="smalle-pagina">
	<h1>Nieuwsbrief</h1>

	{#if data.aangemeld}
		<div class="melding goed" role="status">
			<strong>Check je mail.</strong>
			We hebben je een mail gestuurd met een link om je aanmelding te bevestigen. Pas daarna ontvang
			je berichten. Niets ontvangen? Kijk ook in je spamfolder.
		</div>
	{:else}
		<p class="inleiding">
			Hoor als eerste wanneer er nieuwe tickets beschikbaar zijn. [[NIEUWSBRIEF: hoe vaak en waarover
			je berichten stuurt]]
		</p>

		{#if fout('algemeen')}
			<p class="melding fout" role="alert">{fout('algemeen')}</p>
		{/if}

		<form method="POST" use:enhance class="formulier" novalidate>
			<Honeypot />

			<div class="veld">
				<label for="email">E-mailadres</label>
				<input
					id="email"
					name="email"
					type="email"
					autocomplete="email"
					required
					value={form?.waarden?.email ?? ''}
					aria-invalid={fout('email') ? 'true' : undefined}
					aria-describedby={fout('email') ? 'fout-email' : undefined}
				/>
				{#if fout('email')}<p class="veld-fout" id="fout-email">{fout('email')}</p>{/if}
			</div>

			<div class="veld">
				<label for="telefoon">
					Telefoon <span class="optioneel">(alleen nodig voor WhatsApp/sms)</span>
				</label>
				<input
					id="telefoon"
					name="telefoon"
					type="tel"
					autocomplete="tel"
					value={form?.waarden?.telefoon ?? ''}
					aria-invalid={fout('telefoon') ? 'true' : undefined}
					aria-describedby={fout('telefoon') ? 'fout-telefoon' : undefined}
				/>
				{#if fout('telefoon')}<p class="veld-fout" id="fout-telefoon">{fout('telefoon')}</p>{/if}
			</div>

			<fieldset class="veld" aria-describedby={fout('kanalen') ? 'fout-kanalen' : undefined}>
				<legend>Hoe wil je berichten ontvangen?</legend>
				<label class="vinkje">
					<input type="checkbox" name="per_mail" value="ja" checked={perMail} />
					Ja, ik wil de nieuwsbrief per e-mail ontvangen.
				</label>
				<label class="vinkje">
					<input type="checkbox" name="per_whatsapp" value="ja" checked={perWhatsapp} />
					Ja, ik wil berichten per WhatsApp of sms ontvangen.
				</label>
				{#if fout('kanalen')}<p class="veld-fout" id="fout-kanalen">{fout('kanalen')}</p>{/if}
			</fieldset>

			<button type="submit" class="knop">Aanmelden</button>
			<p class="klein zacht">
				Je krijgt eerst een mail om je aanmelding te bevestigen. Uitschrijven kan altijd via de link in
				elke mail. Zie de <a href="/privacy">privacyverklaring</a>.
			</p>
		</form>
	{/if}
</article>

<!--
	NOG IN TE VULLEN OP DEZE PAGINA (/nieuwsbrief):
	- [[NIEUWSBRIEF: hoe vaak en waarover je berichten stuurt]]
	- Laat de tekst bij de vinkjes nakijken (toestemming per kanaal).
-->
