<!--
	Knop met bevestiging in twee stappen, zonder JavaScript (zoals "Terugbetalen"):
	1. tik op de knop → er klapt een blok open met de vraag
	2. pas "Ja, …" verstuurt de form action
	Zo gebeurt er niets per ongeluk, ook niet met een duim op een telefoon.
-->
<script>
	import { enhance } from '$app/forms';

	/**
	 * @type {{
	 *   actie: string,
	 *   label: string,
	 *   vraag: string,
	 *   bevestig: string,
	 *   velden?: Record<string, string>,
	 *   soort?: 'gevaar' | 'gewoon'
	 * }}
	 */
	let { actie, label, vraag, bevestig, velden = {}, soort = 'gevaar' } = $props();

	let open = $state(false);
	let bezig = $state(false);
</script>

<details class="bevestig bevestig-{soort}" bind:open>
	<summary>{label}</summary>
	<form
		method="POST"
		action={actie}
		use:enhance={() => {
			bezig = true;
			return async ({ update }) => {
				await update();
				bezig = false;
				open = false;
			};
		}}
	>
		{#each Object.entries(velden) as [naam, waarde] (naam)}
			<input type="hidden" name={naam} value={waarde} />
		{/each}
		<p>{vraag}</p>
		<div class="bevestig-knoppen">
			<button type="submit" class="knop-{soort}" disabled={bezig}>{bezig ? 'Bezig…' : bevestig}</button>
			<button type="button" class="secundair" onclick={() => (open = false)}>Annuleren</button>
		</div>
	</form>
</details>
