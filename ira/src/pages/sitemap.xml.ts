import type { APIRoute } from 'astro';

const pages = [
	{ path: '/', priority: '1.0' },
	{ path: '/games/cozy-crops/', priority: '0.8' },
	{ path: '/games/clam-collector/', priority: '0.8' },
	{ path: '/games/food-run/', priority: '0.8' },
	{ path: '/games/tag-time/', priority: '0.8' },
];

export const GET: APIRoute = ({ site }) => {
	const base = site ?? new URL('https://ira.seth.ltd');
	const urls = pages
		.map(
			({ path, priority }) => `  <url>
    <loc>${new URL(path, base).href}</loc>
    <priority>${priority}</priority>
  </url>`,
		)
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
		},
	});
};
