// /nieuwsbrief/bevestigen?token=… – double opt-in.
// Het openen van de link verandert nog niets (spamscanners openen links ook);
// pas de knop op de pagina (POST) bevestigt de aanmelding.
import { zoekBijToken, bevestig } from '#lib/server/nieuwsbrief.js';

export async function load({ url }) {
	const token = url.searchParams.get('token');
	const rij = await zoekBijToken('bevestig_token', token);
	return {
		token,
		geldig: Boolean(rij),
		alActief: Boolean(rij?.bevestigd_op && !rij?.uitgeschreven_op)
	};
}

export const actions = {
	default: async ({ request }) => {
		const token = (await request.formData()).get('token');
		return { resultaat: await bevestig(token) };
	}
};
