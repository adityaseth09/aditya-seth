import type { APIRoute } from "astro";
import { GAMES, SITE_URL } from "../data/games";

function escapeXml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&apos;");
}

interface SitemapEntry {
	path: string;
	priority: string;
	lastmod?: string;
	images?: { loc: string; title: string }[];
}

export const GET: APIRoute = ({ site }) => {
	const base = site ?? new URL(SITE_URL);
	const latestGameUpdate = GAMES.map((g) => g.updated).sort().at(-1);

	const pages: SitemapEntry[] = [
		{
			path: "/",
			priority: "1.0",
			lastmod: latestGameUpdate,
			images: [
				{ loc: "/og-image.png", title: "Ira's Games — Free Kid-Friendly Browser Games" },
				{ loc: "/ira-sketch-food-run.jpg", title: "Ira's hand-drawn sketch for Food Run" },
				{ loc: "/ira-sketch-obstacle-course.jpg", title: "Ira's hand-drawn obstacle course sketch for Tag Time" },
				{ loc: "/ira-sketch-tag-time.jpg", title: "Ira's hand-drawn title screen sketch for Tag Time" },
			],
		},
		...GAMES.map((game) => ({
			path: game.href,
			priority: "0.9",
			lastmod: game.updated,
			images: [
				{ loc: game.ogImage, title: game.ogImageAlt },
				...(game.sketch.src.startsWith("/")
					? [{ loc: game.sketch.src, title: game.sketch.alt }]
					: []),
			],
		})),
	];

	const urls = pages
		.map(({ path, priority, lastmod, images }) => {
			const imageXml = (images ?? [])
				.map(
					(img) => `    <image:image>
      <image:loc>${escapeXml(new URL(img.loc, base).href)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
    </image:image>`,
				)
				.join("\n");

			return `  <url>
    <loc>${escapeXml(new URL(path, base).href)}</loc>${lastmod ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>` : ""}
    <priority>${priority}</priority>${imageXml ? `\n${imageXml}` : ""}
  </url>`;
		})
		.join("\n");

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;

	return new Response(xml, {
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
		},
	});
};
