<!--
	Aanmeldformulier voor de nieuwsbrief: op /nieuwsbrief én in de popup.
	Altijd hetzelfde: e-mail, telefoon (alleen voor WhatsApp/sms), twee LOSSE vinkjes
	(toestemming per kanaal), honeypot en double opt-in (zie src/lib/server/nieuwsbrief.js).

	popup = false: gewoon formulier van de pagina; de server stuurt door naar ?aangemeld.
	popup = true:  post naar /nieuwsbrief, maar blijft in de popup; na aanmelden toont
	               hij "Check je mail" en roept onaangemeld() aan. Het telefoonveld
	               verschijnt pas als je WhatsApp/sms aanvinkt (past beter op een telefoon).
-->
<script>
	import { enhance } from '$app/forms';
	import Honeypot from '#lib/Honeypot.svelte';

	/**
	 * @type {{
	 *   form?: { fouten?: Record<string, string>, waarden?: { email: string, telefoon: string, perMail: boolean, perWhatsapp: boolean } } | null,
	 *   popup?: boolean,
	 *   onaangemeld?: () => void
	 * }}
	 */
	let { form = null, popup = false, onaangemeld = () => {} } = $props();

	// In de popup houden we het resultaat zelf bij (de pagina eronder heeft er niets mee te maken).
	let popupResultaat = $state(null);
	let klaar = $state(false);
	let bezig = $state(false);

	const resultaat = $derived(popup ? popupResultaat : form);
	const fout = (veld) => resultaat?.fouten?.[veld];
	const p = $derived(popup ? 'popup-' : ''); // unieke id's

	// Standaard staat "per e-mail" aan; na een fout tonen we wat de bezoeker koos.
	let perMail = $state(true);
	let perWhatsapp = $state(false);
	$effect.pre(() => {
		perMail = resultaat?.waarden ? resultaat.waarden.perMail : true;
		perWhatsapp = resultaat?.waarden?.perWhatsapp ?? false;
	});

	const toonTelefoon = $derived(!popup || perWhatsapp || Boolean(fout('telefoon')));

	function versturen() {
		bezig = true;
		return async ({ result, update }) => {
			bezig = false;
			if (!popup) {
				await update();
				if (result.type === 'redirect') onaangemeld();
				return;
			}
			if (result.type === 'redirect') {
				klaar = true;
				onaangemeld();
			} else if (result.type === 'failure') {
				popupResultaat = result.data;
			} else {
				popupResultaat = { fouten: { algemeen: 'Er ging iets mis. Probeer het later opnieuw.' } };
			}
		};
	}
</script>

{#if klaar}
	<div class="melding goed" role="status">
		<strong>Check je mail.</strong>
		We hebben je een mail gestuurd met een link om je aanmelding te bevestigen. Pas daarna ontvang je berichten.
	</div>
{:else}
	{#if fout('algemeen')}
		<p class="melding fout" role="alert">{fout('algemeen')}</p>
	{/if}

	<form
		method="POST"
		action={popup ? '/nieuwsbrief' : undefined}
		use:enhance={versturen}
		class="formulier"
		class:formulier-compact={popup}
		novalidate
	>
		<Honeypot />

		<div class="veld">
			<label for="{p}email">E-mailadres</label>
			<input
				id="{p}email"
				name="email"
				type="email"
				autocomplete="email"
				required
				value={resultaat?.waarden?.email ?? ''}
				aria-invalid={fout('email') ? 'true' : undefined}
				aria-describedby={fout('email') ? `${p}fout-email` : undefined}
			/>
			{#if fout('email')}<p class="veld-fout" id="{p}fout-email">{fout('email')}</p>{/if}
		</div>

		<fieldset class="veld" aria-describedby={fout('kanalen') ? `${p}fout-kanalen` : undefined}>
			<legend>Hoe wil je berichten ontvangen?</legend>
			<label class="vinkje">
				<input type="checkbox" name="per_mail" value="ja" bind:checked={perMail} />
				Ja, ik wil de nieuwsbrief per e-mail ontvangen.
			</label>
			<label class="vinkje">
				<input type="checkbox" name="per_whatsapp" value="ja" bind:checked={perWhatsapp} />
				Ja, ik wil berichten per WhatsApp of sms ontvangen.
			</label>
			{#if fout('kanalen')}<p class="veld-fout" id="{p}fout-kanalen">{fout('kanalen')}</p>{/if}
		</fieldset>

		{#if toonTelefoon}
			<div class="veld">
				<label for="{p}telefoon">
					Telefoon <span class="optioneel">(alleen nodig voor WhatsApp/sms)</span>
				</label>
				<input
					id="{p}telefoon"
					name="telefoon"
					type="tel"
					autocomplete="tel"
					value={resultaat?.waarden?.telefoon ?? ''}
					aria-invalid={fout('telefoon') ? 'true' : undefined}
					aria-describedby={fout('telefoon') ? `${p}fout-telefoon` : undefined}
				/>
				{#if fout('telefoon')}<p class="veld-fout" id="{p}fout-telefoon">{fout('telefoon')}</p>{/if}
			</div>
		{/if}

		<button type="submit" class="knop" disabled={bezig}>{bezig ? 'Bezig…' : 'Aanmelden'}</button>
		<p class="klein zacht">
			Je krijgt eerst een mail om je aanmelding te bevestigen. Uitschrijven kan altijd via de link in elke
			mail. Zie de <a href="/privacy">privacyverklaring</a>.
		</p>
	</form>
{/if}
