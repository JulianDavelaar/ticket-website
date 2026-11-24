import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Deploy naar Vercel (zie README, hoofdstuk Deployen).
			adapter: adapter(),

			// CSRF: de ingebouwde Origin-check staat UIT, omdat die geen uitzonderingen
			// per pad kent en Mollie's webhook (zonder Origin-header) dan een 403 krijgt.
			// De check is nagebouwd in src/hooks.server.js, met precies één uitzondering:
			// /api/webhook. Haal deze regel niet weg zonder ook de hook aan te passen.
			// (In SvelteKit 3 is `csrf.checkOrigin` verwijderd; '*' is de manier om uit te zetten.)
			csrf: {
				trustedOrigins: ['*']
			}
		})
	],

	server: {
		// De dev-server weigert standaard verzoeken op een onbekende hostnaam.
		// Sta cloudflared quick tunnels toe, zodat jij én Mollie (webhook) erbij kunnen.
		allowedHosts: ['.trycloudflare.com']
	}
});
