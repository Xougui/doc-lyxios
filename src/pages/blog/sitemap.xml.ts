import type { APIRoute } from 'astro';
import { escapeXml, getBlogPosts, getPostUrl } from '../../lib/blog';

export const GET: APIRoute = async ({ site }) => {
	const base = (site?.toString() ?? 'https://doc.lyxios.fr').replace(/\/$/, '');
	const posts = await getBlogPosts('fr');

	const urls = [
		`	<url>
		<loc>${escapeXml(`${base}/blog/`)}</loc>
		<lastmod>${(posts[0]?.data.lastUpdated ?? posts[0]?.data.date ?? new Date()).toISOString()}</lastmod>
	</url>`,
		...posts.map((post) => {
			const loc = `${base}${getPostUrl(post, 'fr')}`;
			const lastmod = (post.data.lastUpdated ?? post.data.date).toISOString();
			return `	<url>
		<loc>${escapeXml(loc)}</loc>
		<lastmod>${lastmod}</lastmod>
	</url>`;
		}),
	].join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
};
