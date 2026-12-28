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
			{ loc: '/og-image.png', title: 'Aakrit Seth — FIDE-Rated Online Chess Coach for Kids & Teens' },
			{ loc: '/images/zukertort-champions-2023.jpg', title: 'Dutch Youth Club Team Champions 2023 — Zukertort Amstelveen' },
			{ loc: '/images/sc-weisse-dame-dvm-2021.jpg', title: 'SC Weisse Dame — German Youth Team Championship U10 2021' },
		],
	},
];

export const GET: APIRoute = ({ site }) => {
	const base = site ?? new URL('https://aakrit.seth.ltd');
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
