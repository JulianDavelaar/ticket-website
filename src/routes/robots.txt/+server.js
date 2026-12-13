// /robots.txt – wat zoekmachines wel en niet mogen bekijken, en waar de sitemap staat.
// (Vervangt het oude static/robots.txt, omdat de sitemap-regel het volledige domein nodig heeft.)
import { BASE_URL } from '#lib/server/base-url.js';

export function GET() {
	const site = BASE_URL.replace(/\/+$/, '');
	const tekst = [
		'User-agent: *',
		'Allow: /',
		// Admin, betaalpagina's en de winkelwagen horen niet in Google
		'Disallow: /admin',
		'Disallow: /api/',
		'Disallow: /winkelwagen',
		'Disallow: /bedankt/',
		'',
		`Sitemap: ${site}/sitemap.xml`,
		''
	].join('\n');
	return new Response(tekst, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}
