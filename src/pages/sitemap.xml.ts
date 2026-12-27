import type { APIRoute } from 'astro';

const pages = [
	{ path: '/', priority: '1.0' },
	{ path: '/sre/', priority: '0.8' },
	{ path: '/db/', priority: '0.8' },
];

export const GET: APIRoute = ({ site }) => {
	const base = site ?? new URL('https://aditya.seth.ltd');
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
