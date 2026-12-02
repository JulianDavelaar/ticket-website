<!--
	Badges bij een event. Alleen als ze kloppen: berekend in src/lib/server/events.js
	uit de echte voorraad en verkopen. Nooit met de hand zetten.
-->
<script>
	/** @type {{ badges: { nogMaar: number | null, veelGevraagd: boolean } }} */
	let { badges } = $props();
</script>

{#if badges.nogMaar || badges.veelGevraagd}
	<span class="badges">
		{#if badges.nogMaar}
			<span class="badge badge-schaars"
				><span aria-hidden="true">🔥</span> Nog maar {badges.nogMaar}
				{badges.nogMaar === 1 ? 'ticket' : 'tickets'}</span
			>
		{/if}
		{#if badges.veelGevraagd}
			<span class="badge badge-populair">Veel gevraagd</span>
		{/if}
	</span>
{/if}
