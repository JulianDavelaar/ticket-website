// /sitemap.xml – de lijst met pagina's voor Google en Bing: de vaste pagina's en
// elk komend event dat niet verborgen is. Wordt elke keer vers gemaakt, dus een
// nieuw event staat er meteen in. Google vindt hem via /robots.txt; je kunt hem
// ook aanmelden in Google Search Console (zie de pull request).
import { supabase, controleer } from '#lib/server/supabase.js';
import { BASE_URL } from '#lib/server/base-url.js';

const VASTE_PAGINAS = ['/', '/tickets-verkopen', '/voorwaarden', '/privacy', '/retour'];

const xml = (tekst) =>
	String(tekst).replace(/[&<>"']/g, (t) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[t]);

export async function GET() {
	const site = BASE_URL.replace(/\/+$/, '');
	const events = controleer(
		await supabase
			.from('events')
			.select('slug')
			.gte('datum', new Date().toISOString())
			.is('verborgen_op', null)
			.order('datum')
	);

	const regels = [...VASTE_PAGINAS, ...events.map((e) => `/event/${e.slug}`)].map(
		(pad) => `<url><loc>${xml(site + pad)}</loc></url>`
	);

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${regels.join('\n')}\n</urlset>\n`,
		{
			headers: {
				'content-type': 'application/xml; charset=utf-8',
				// Een uur in de cache van Vercel; daarna vers uit de database
				'cache-control': 'public, max-age=0, s-maxage=3600'
			}
		}
	);
}
