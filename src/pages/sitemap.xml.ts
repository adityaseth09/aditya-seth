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
		lastmod: '2026-12-28',
		images: [
			{ loc: '/og-image.png', title: 'Aditya Kumar Seth — SRE Engineering Manager & Infra Leader' },
			{ loc: '/aditya.jpg', title: 'Portrait of Aditya Kumar Seth' },
		],
	},
	{
		path: '/sre/',
		priority: '0.8',
		lastmod: '2026-11-04',
		images: [{ loc: '/og-image.png', title: 'Aditya Kumar Seth — SRE Observability View' }],
	},
	{
		path: '/db/',
		priority: '0.8',
		lastmod: '2026-09-21',
		images: [{ loc: '/og-image.png', title: 'Aditya Kumar Seth — Database Resume View' }],
	},
];

export const GET: APIRoute = ({ site }) => {
	const base = site ?? new URL('https://aditya.seth.ltd');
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
