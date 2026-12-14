import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// De poort die Paseo aan deze workspace gaf (zie paseo.json), of null buiten Paseo.
const paseoPoort = Number(process.env.PASEO_PORT) || null;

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
		// Paseo geeft elke workspace een eigen poort uit het bereik in paseo.json en zet die in
		// PASEO_PORT. Zo kun je in meerdere worktrees tegelijk een dev-server draaien zonder
		// botsing. Buiten Paseo blijft het gewoon 5173.
		port: paseoPoort ?? 5173,
		// Met een poort van Paseo mag Vite niet stilletjes uitwijken naar een andere poort:
		// de service zou dan op de verkeerde plek draaien.
		strictPort: paseoPoort !== null,

		// De dev-server weigert standaard verzoeken op een onbekende hostnaam.
		// Sta cloudflared quick tunnels toe, zodat jij én Mollie (webhook) erbij kunnen.
		allowedHosts: ['.trycloudflare.com']
	},

	preview: {
		port: paseoPoort ?? 4173,
		strictPort: paseoPoort !== null,
		allowedHosts: ['.trycloudflare.com']
	}
});
