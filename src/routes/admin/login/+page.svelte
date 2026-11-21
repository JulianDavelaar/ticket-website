<script>
	let { form } = $props();
</script>

<svelte:head>
	<title>Inloggen · Admin</title>
</svelte:head>

<div class="login">
	<h1>Inloggen</h1>

	{#if form?.melding}
		<p class="admin-melding fout" role="alert">{form.melding}</p>
	{/if}

	<!-- Bewust zonder use:enhance: na het inloggen volgt een gewone page load. -->
	<form method="POST">
		<label for="wachtwoord">Wachtwoord</label>
		<!-- svelte-ignore a11y_autofocus -->
		<input
			id="wachtwoord"
			name="wachtwoord"
			type="password"
			autocomplete="current-password"
			required
			autofocus
		/>
		<button type="submit">Inloggen</button>
	</form>
</div>
