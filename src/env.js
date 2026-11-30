// Omgevingsvariabelen van de app.
// In SvelteKit 3 declareer je ze hier; daarna importeer je ze uit
// `$app/env/public` (mag naar de browser) of `$app/env/private` (alleen server).
//
// LET OP: de WAARDEN horen NIET in dit bestand (dit bestand wordt gecommit),
// maar in `.env` (zie `.env.example`). `description` is alleen uitleg.
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	SUPABASE_URL: {
		// Privé: alleen de server praat met Supabase (vroeger PUBLIC_SUPABASE_URL).
		public: false,
		static: true,
		description:
			'URL van je Supabase-project, zonder /rest/v1 erachter, bv. https://abcdefgh.supabase.co',
		// Vangt een veelgemaakte fout af: de REST-URL in plaats van de project-URL.
		schema: (waarde) => {
			if (!waarde) {
				throw new Error(
					'SUPABASE_URL ontbreekt in .env (heette vroeger PUBLIC_SUPABASE_URL; hernoem die regel)'
				);
			}
			if (waarde.includes('/rest/v1')) {
				throw new Error(
					'SUPABASE_URL moet de project-URL zijn, zonder /rest/v1 (bv. https://abcdefgh.supabase.co)'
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
			'Publieke https-URL waarop deze app bereikbaar is, bv. je cloudflared-tunnel. Mollie gebruikt hem voor de redirect en de webhook. Op Vercel mag hij leeg blijven: dan wordt VERCEL_PROJECT_PRODUCTION_URL gebruikt (zie src/lib/server/base-url.js).',
		schema: (waarde) => {
			// Leeg mag; base-url.js valt dan terug op de URL die Vercel zelf meegeeft.
			if (!waarde) return undefined;
			if (!waarde.startsWith('https://')) {
				throw new Error(
					'PUBLIC_BASE_URL moet met https:// beginnen; Mollie kan localhost niet bereiken (gebruik je tunnel-URL)'
				);
			}
			return waarde.replace(/\/+$/, '');
		}
	},
	VERCEL_PROJECT_PRODUCTION_URL: {
		public: false,
		static: true,
		description:
			'Wordt door Vercel zelf gezet (bv. ticket-site-abc.vercel.app, zonder https://). Niet zelf invullen.',
		// Optioneel: lokaal bestaat hij niet.
		schema: (waarde) => waarde || undefined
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
	},
	RESEND_API_KEY: {
		public: false,
		static: true,
		description: 'API-key van Resend (re_…), voor de bevestigingsmail. Alleen server-side.',
		schema: (waarde) => {
			if (!waarde || !waarde.startsWith('re_')) {
				throw new Error('RESEND_API_KEY ontbreekt of begint niet met re_ (Resend → API Keys)');
			}
			return waarde;
		}
	},
	MAIL_VAN: {
		public: false,
		static: true,
		description:
			'Afzender van de mails, bv. tickets@mijndomein.nl (de app zet de winkelnaam ervoor) of "Naam <tickets@mijndomein.nl>". Het domein moet bij Resend geverifieerd zijn.',
		schema: (waarde) => valideerMailadres('MAIL_VAN', waarde)
	},
	MAIL_ANTWOORD_NAAR: {
		public: false,
		static: true,
		description:
			'Jouw eigen adres: hier komen antwoorden op de bevestigingsmail binnen, en dit adres staat als contactadres op /contact en in de mail.',
		schema: (waarde) => valideerMailadres('MAIL_ANTWOORD_NAAR', waarde)
	},
	WHATSAPP_NUMMER: {
		public: true, // komt in de link van de WhatsApp-knop, dus mag naar de browser
		static: true,
		description:
			'WhatsApp-nummer voor de knop rechtsonder: alleen cijfers, met landcode en zonder +, bv. 31612345678. Leeg = geen WhatsApp-knop.',
		schema: (waarde) => {
			if (!waarde) return undefined; // optioneel: zonder nummer geen knop
			if (!/^[1-9]\d{7,14}$/.test(waarde)) {
				throw new Error(
					'WHATSAPP_NUMMER moet alleen cijfers zijn, met landcode en zonder + of 0 vooraan (bv. 31612345678)'
				);
			}
			return waarde;
		}
	}
});

/** Accepteert "iemand@domein.nl" of "Naam <iemand@domein.nl>". */
function valideerMailadres(naam, waarde) {
	const adres = waarde?.match(/<([^>]+)>\s*$/)?.[1] ?? waarde;
	if (!adres || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(adres.trim())) {
		throw new Error(`${naam} ontbreekt of is geen geldig e-mailadres`);
	}
	return waarde.trim();
}
