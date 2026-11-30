<script>
	import './admin.css';
	import { page } from '$app/state';

	let { data, children } = $props();
</script>

<svelte:head>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="admin">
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
