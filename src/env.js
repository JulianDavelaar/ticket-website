// Omgevingsvariabelen van de app.
// In SvelteKit 3 declareer je ze hier; daarna importeer je ze uit
// `$app/env/public` (mag naar de browser) of `$app/env/private` (alleen server).
//
// LET OP: de WAARDEN horen NIET in dit bestand (dit bestand wordt gecommit),
// maar in `.env` (zie `.env.example`). `description` is alleen uitleg.
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_SUPABASE_URL: {
		public: true,
		static: true,
		description:
			'URL van je Supabase-project, zonder /rest/v1 erachter, bv. https://abcdefgh.supabase.co',
		// Vangt een veelgemaakte fout af: de REST-URL in plaats van de project-URL.
		schema: (waarde) => {
			if (!waarde) throw new Error('PUBLIC_SUPABASE_URL ontbreekt in .env');
			if (waarde.includes('/rest/v1')) {
				throw new Error(
					'PUBLIC_SUPABASE_URL moet de project-URL zijn, zonder /rest/v1 (bv. https://abcdefgh.supabase.co)'
				);
			}
			return waarde.replace(/\/+$/, '');
		}
	},
	SUPABASE_SECRET_KEY: {
		public: false,
		static: true,
		description:
			'Secret key (sb_secret_…) of service_role-key van Supabase. Alleen server-side gebruiken!'
	},
	MOLLIE_API_KEY: {
		public: false,
		static: true,
		description: 'Test-API-key van Mollie (test_…). Alleen server-side gebruiken!',
		// Fase 2 werkt alleen in testmodus: een live-key weigeren we bewust.
		schema: (waarde) => {
			if (!waarde) throw new Error('MOLLIE_API_KEY ontbreekt in .env');
			if (!waarde.startsWith('test_')) {
				throw new Error('MOLLIE_API_KEY moet een test-key zijn (begint met test_)');
			}
			return waarde;
		}
	},
	PUBLIC_BASE_URL: {
		public: true,
		static: true,
		description:
			'Publieke https-URL waarop deze app bereikbaar is (je cloudflared-tunnel), bv. https://iets-iets.trycloudflare.com. Mollie gebruikt hem voor de redirect en de webhook.',
		schema: (waarde) => {
			if (!waarde) throw new Error('PUBLIC_BASE_URL ontbreekt in .env');
			if (!waarde.startsWith('https://')) {
				throw new Error(
					'PUBLIC_BASE_URL moet met https:// beginnen; Mollie kan localhost niet bereiken (gebruik je tunnel-URL)'
				);
			}
			return waarde.replace(/\/+$/, '');
		}
	},
	ADMIN_PASSWORD: {
		public: false,
		static: true,
		description: 'Wachtwoord voor /admin. Minimaal 12 tekens.',
		schema: (waarde) => {
			if (!waarde || waarde.length < 12) {
				throw new Error('ADMIN_PASSWORD ontbreekt of is korter dan 12 tekens');
			}
			return waarde;
		}
	},
	ADMIN_SECRET: {
		public: false,
		static: true,
		description:
			'Geheime sleutel om de admin-cookie te ondertekenen (HMAC). Minimaal 32 tekens, willekeurig gegenereerd; zie README.',
		schema: (waarde) => {
			if (!waarde || waarde.length < 32) {
				throw new Error('ADMIN_SECRET ontbreekt of is korter dan 32 tekens (zie README om er een te genereren)');
			}
			return waarde;
		}
	}
});
