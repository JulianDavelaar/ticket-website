<!--
	Aanmeldformulier voor de nieuwsbrief: onderaan de homepage én in de popup.
	E-mail, twee LOSSE vinkjes (toestemming per kanaal), telefoon zodra je WhatsApp/sms
	aanvinkt, honeypot en double opt-in (zie src/lib/server/nieuwsbrief.js).
	Het formulier houdt zijn resultaat zelf bij, zodat de popup op elke pagina werkt.
-->
<script>
	import { enhance } from '$app/forms';
	import Honeypot from '#lib/Honeypot.svelte';
	import Veld from '#lib/Veld.svelte';
	import { nieuwsbriefAangemeld } from '#lib/nieuwsbriefPopup.js';

	/** @type {{ begin?: { aangemeld?: boolean, fouten?: Record<string, string>, waarden?: any }, onaangemeld?: () => void }} */
	let { begin, onaangemeld = () => {} } = $props();

	let resultaat = $derived(begin); // begin: alleen gevuld zonder JavaScript
	let bezig = $state(false);
	let perWhatsapp = $derived(resultaat?.waarden?.perWhatsapp ?? false);
	const fouten = $derived(resultaat?.fouten ?? {});

	function versturen() {
		bezig = true;
		return async ({ result }) => {
			bezig = false;
			resultaat = result.data?.nieuwsbrief ?? {
				...resultaat,
				fouten: { algemeen: 'Er ging iets mis. Probeer het later opnieuw.' }
			};
			if (resultaat.aangemeld) {
				nieuwsbriefAangemeld(); // de popup hoeft op dit apparaat niet meer te komen
				onaangemeld();
			}
		};
	}
</script>

{#if resultaat?.aangemeld}
	<div class="melding goed" role="status">
		<strong>Check je mail.</strong>
		We hebben je een mail gestuurd met een link om je aanmelding te bevestigen. Pas daarna ontvang je berichten.
	</div>
{:else}
	<form method="POST" action="/?/nieuwsbrief#nieuwsbrief" use:enhance={versturen} class="formulier" novalidate>
		<Honeypot />
		{#if fouten.algemeen}<p class="melding fout" role="alert">{fouten.algemeen}</p>{/if}

		<Veld
			label="E-mailadres"
			name="email"
			type="email"
			autocomplete="email"
			value={resultaat?.waarden?.email}
			fout={fouten.email}
		/>

		<fieldset class="veld">
			<legend>Hoe wil je berichten ontvangen?</legend>
			<label class="vinkje">
				<input type="checkbox" name="per_mail" value="ja" checked={resultaat?.waarden?.perMail ?? true} />
				Ja, ik wil de nieuwsbrief per e-mail ontvangen.
			</label>
			<label class="vinkje">
				<input type="checkbox" name="per_whatsapp" value="ja" bind:checked={perWhatsapp} />
				Ja, ik wil berichten per WhatsApp of sms ontvangen.
			</label>
			{#if fouten.kanalen}<p class="veld-fout" role="alert">{fouten.kanalen}</p>{/if}
		</fieldset>

		{#if perWhatsapp || fouten.telefoon}
			<Veld
				label="Telefoon"
				name="telefoon"
				type="tel"
				autocomplete="tel"
				optioneel="alleen voor WhatsApp/sms"
				value={resultaat?.waarden?.telefoon}
				fout={fouten.telefoon}
			/>
		{/if}

		<button type="submit" class="knop" disabled={bezig}>{bezig ? 'Bezig…' : 'Aanmelden'}</button>
		<p class="klein zacht">
			Je krijgt eerst een mail om je aanmelding te bevestigen. Uitschrijven kan altijd via de link in elke mail. Zie
			de <a href="/privacy">privacyverklaring</a>.
		</p>
	</form>
{/if}
