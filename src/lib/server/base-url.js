// De publieke URL van deze app. Mollie stuurt de klant terug naar
// <BASE_URL>/bedankt/... en roept de webhook aan op <BASE_URL>/api/webhook.
//
// 1. PUBLIC_BASE_URL uit .env / Vercel, als die gezet is (lokaal: je tunnel-URL);
// 2. anders, op Vercel: de productie-URL die Vercel zelf meegeeft
//    (VERCEL_PROJECT_PRODUCTION_URL). Zo hoef je die bij de eerste deploy niet te
//    raden, en werkt het later ook met een eigen domein.
import { PUBLIC_BASE_URL } from '$app/env/public';
import { VERCEL_PROJECT_PRODUCTION_URL } from '$app/env/private';

function bepaalBaseUrl() {
	if (PUBLIC_BASE_URL) return PUBLIC_BASE_URL;

	if (VERCEL_PROJECT_PRODUCTION_URL) {
		return `https://${VERCEL_PROJECT_PRODUCTION_URL.replace(/\/+$/, '')}`;
	}

	throw new Error(
		'PUBLIC_BASE_URL ontbreekt. Zet in .env je tunnel-URL (bv. https://iets-iets.trycloudflare.com).'
	);
}

export const BASE_URL = bepaalBaseUrl();
