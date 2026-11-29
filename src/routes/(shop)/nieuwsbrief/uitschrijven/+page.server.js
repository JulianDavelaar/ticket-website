// /nieuwsbrief/uitschrijven?token=… – werkt zonder inloggen.
// Het openen van de link verandert nog niets (spamscanners openen links ook);
// pas de knop op de pagina (POST) schrijft uit.
import { zoekBijToken, uitschrijven } from '#lib/server/nieuwsbrief.js';

export async function load({ url }) {
	const token = url.searchParams.get('token');
	const rij = await zoekBijToken('uitschrijf_token', token);
	return {
		token,
		geldig: Boolean(rij),
		alUitgeschreven: Boolean(rij?.uitgeschreven_op)
	};
}

export const actions = {
	default: async ({ request }) => {
		const token = (await request.formData()).get('token');
		return { resultaat: await uitschrijven(token) };
	}
};
