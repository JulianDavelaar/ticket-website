// POST /admin/uitloggen – wist de sessie-cookie.
// Een POST (en geen gewone link) zodat een andere site je niet ongemerkt kan uitloggen
// en een browser die links vooraf laadt het niet per ongeluk doet.
import { redirect } from '@sveltejs/kit';
import { stopSessie } from '#lib/server/admin-sessie.js';

export function POST({ cookies }) {
	stopSessie(cookies);
	console.log('[admin] uitgelogd');
	redirect(303, '/admin/login');
}
