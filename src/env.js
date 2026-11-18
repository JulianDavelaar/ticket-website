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
	}
});
