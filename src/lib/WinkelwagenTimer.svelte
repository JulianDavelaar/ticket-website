<!--
	Afteltimer op /winkelwagen: hoe lang de winkelwagen nog bewaard blijft.
	Let op: dit is GEEN reservering. Tickets in de winkelwagen kan een ander nog
	kopen; pas bij afrekenen worden ze 20 minuten vastgehouden. Daarom zegt de
	tekst "bewaard" en niet "gereserveerd".
-->
<script>
	import { invalidateAll } from '$app/navigation';

	/** @type {{ resterendMs: number, onverlopen?: () => void }} */
	let { resterendMs, onverlopen } = $props();

	// Elke nieuwe waarde van de server (na toevoegen/verwijderen) zet de klok opnieuw.
	const eind = $derived(Date.now() + resterendMs);
	let nu = $state(Date.now());

	$effect(() => {
		const klok = setInterval(() => (nu = Date.now()), 1000);
		return () => clearInterval(klok);
	});

	const over = $derived(Math.max(0, eind - nu));
	const minuten = $derived(Math.floor(over / 60000));
	const seconden = $derived(Math.floor((over % 60000) / 1000));
	const tekst = $derived(`${minuten}:${String(seconden).padStart(2, '0')}`);
	const bijnaOm = $derived(over > 0 && over <= 5 * 60000);

	// Schermlezers horen de klok niet elke seconde (role="timer" is stil),
	// alleen bij 5 minuten en 1 minuut.
	const aankondiging = $derived(
		over === 0 ? '' : minuten < 1 ? 'Nog minder dan 1 minuut.' : minuten < 5 ? 'Nog minder dan 5 minuten.' : ''
	);

	// Tijd om: de browser gooit de cookie weg; daarna de pagina opnieuw laden.
	let afgehandeld = false;
	$effect(() => {
		if (over > 0 || afgehandeld) return;
		afgehandeld = true;
		onverlopen?.();
		const wacht = setTimeout(() => invalidateAll(), 1500);
		return () => clearTimeout(wacht);
	});
</script>

<p class="winkelwagen-timer" class:bijna-om={bijnaOm}>
	<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
		stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
		<circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9.5 2h5" />
	</svg>
	{#if over > 0}
		<span>Je winkelwagen blijft nog <strong role="timer">{tekst}</strong> bewaard.</span>
	{:else}
		<span>De tijd is om. Je winkelwagen wordt geleegd…</span>
	{/if}
</p>
<p class="visueel-verborgen" aria-live="polite">{aankondiging}</p>

<style>
	.winkelwagen-timer {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0 0 var(--ruimte);
		padding: 10px 14px;
		border-radius: var(--afronding);
		background: var(--kleur-merk-tint);
		color: var(--kleur-merk);
		border: 1px solid color-mix(in srgb, var(--kleur-merk) 20%, transparent);
	}

	.winkelwagen-timer svg {
		flex: none;
	}

	strong {
		font-variant-numeric: tabular-nums; /* cijfers springen niet heen en weer */
		font-size: 1.05em;
	}

	.bijna-om {
		background: color-mix(in srgb, var(--kleur-koopknop) 10%, white);
		color: var(--kleur-koopknop-donker);
		border-color: var(--kleur-koopknop);
	}
</style>
