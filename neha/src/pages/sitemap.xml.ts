import type { APIRoute } from 'astro';

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

const pages = [
	{
		path: '/',
		priority: '1.0',
		lastmod: '2026-09-22',
		images: [
			{ loc: '/og-image.png', title: 'Neha Seth — Frontend Engineer' },
			{ loc: '/neha.jpg', title: 'Portrait of Neha Seth' },
		],
	},
	{
		path: '/devtools/',
		priority: '0.8',
		lastmod: '2026-09-22',
		images: [{ loc: '/og-image.png', title: 'Neha Seth — DevTools Resume View' }],
	},
];

export const GET: APIRoute = ({ site }) => {
	const base = site ?? new URL('https://neha.seth.ltd');
	const urls = pages
		.map(({ path, priority, lastmod, images }) => {
			const imageXml = images
				.map(
					(img) => `    <image:image>
      <image:loc>${escapeXml(new URL(img.loc, base).href)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
    </image:image>`,
				)
				.join('\n');

			return `  <url>
    <loc>${escapeXml(new URL(path, base).href)}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${priority}</priority>
${imageXml}
  </url>`;
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
		},
	});
};
