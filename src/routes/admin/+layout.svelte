<script>
	import './admin.css';
	import { page } from '$app/state';

	let { data, children } = $props();
</script>

<svelte:head>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="admin">
	<!-- Altijd zichtbaar: werk je met echte of met testbetalingen? (zie src/lib/server/mollie.js) -->
	{#if data.mollieModus === 'live'}
		<p class="modus-balk modus-live" role="status">
			<strong>LIVE</strong> · Mollie draait met echte betalingen. Terugbetalen gaat om echt geld.
		</p>
	{:else}
		<p class="modus-balk modus-test" role="status">
			<strong>TEST</strong> · Mollie draait in testmodus: er wordt geen echt geld afgeschreven.
		</p>
	{/if}

	<header class="admin-balk">
		<strong>Admin</strong>
		{#if data.isAdmin}
			<nav>
				<a href="/admin" aria-current={page.url.pathname === '/admin' ? 'page' : undefined}>Werklijst</a>
				<a
					href="/admin/voorraad"
					aria-current={page.url.pathname === '/admin/voorraad' ? 'page' : undefined}>Voorraad</a
				>
				<a
					href="/admin/events"
					aria-current={page.url.pathname.startsWith('/admin/events') ? 'page' : undefined}>Events</a
				>
				<!-- Gewone POST zonder JavaScript; de server wist de cookie en stuurt door naar de login. -->
				<form method="POST" action="/admin/uitloggen">
					<button type="submit" class="link-knop">Uitloggen</button>
				</form>
			</nav>
		{/if}
	</header>

	<main class="admin-inhoud">
		{@render children()}
	</main>
</div>
