// /sitemap.xml – de lijst met pagina's voor Google en Bing: de vaste pagina's en
// elk komend event dat niet verborgen is. Wordt elke keer vers gemaakt, dus een
// nieuw event staat er meteen in. Google vindt hem via /robots.txt; je kunt hem
// ook aanmelden in Google Search Console (zie de pull request).
import { supabase, controleer } from '#lib/server/supabase.js';
import { BASE_URL } from '#lib/server/base-url.js';

const VASTE_PAGINAS = [
	{ pad: '/', prioriteit: '1.0', frequentie: 'daily' },
	{ pad: '/tickets', prioriteit: '0.9', frequentie: 'daily' },
	{ pad: '/aanvragen', prioriteit: '0.6', frequentie: 'monthly' },
	{ pad: '/tickets-verkopen', prioriteit: '0.6', frequentie: 'monthly' },
	{ pad: '/hoe-het-werkt', prioriteit: '0.5', frequentie: 'monthly' },
	{ pad: '/faq', prioriteit: '0.5', frequentie: 'monthly' },
	{ pad: '/contact', prioriteit: '0.4', frequentie: 'yearly' },
	{ pad: '/nieuwsbrief', prioriteit: '0.3', frequentie: 'yearly' },
	{ pad: '/voorwaarden', prioriteit: '0.2', frequentie: 'yearly' },
	{ pad: '/privacy', prioriteit: '0.2', frequentie: 'yearly' },
	{ pad: '/retour', prioriteit: '0.2', frequentie: 'yearly' }
];

const xml = (tekst) =>
	String(tekst).replace(/[&<>"']/g, (t) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[t]);

export async function GET() {
	const site = BASE_URL.replace(/\/+$/, '');
	const events = controleer(
		await supabase
			.from('events')
			.select('slug, aangemaakt_op')
			.gte('datum', new Date().toISOString())
			.is('verborgen_op', null)
			.order('datum')
	);

	const regels = [
		...VASTE_PAGINAS.map(
			(p) => `<url><loc>${xml(site + p.pad)}</loc><changefreq>${p.frequentie}</changefreq><priority>${p.prioriteit}</priority></url>`
		),
		...events.map(
			(e) =>
				`<url><loc>${xml(`${site}/event/${e.slug}`)}</loc>${e.aangemaakt_op ? `<lastmod>${xml(e.aangemaakt_op.slice(0, 10))}</lastmod>` : ''}<changefreq>daily</changefreq><priority>0.8</priority></url>`
		)
	];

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
