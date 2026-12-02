import { getAllPosts } from '$lib/content';
import { SITE_URL, metaDescription } from '$lib/seo';

export const prerender = true;

const esc = (v: string) =>
	v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function GET() {
	const posts = await getAllPosts();
	const items = posts
		.map((p) => {
			const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
			const date = new Date(p.date);
			const pub = isNaN(date.getTime()) ? '' : `\t\t\t<pubDate>${date.toUTCString()}</pubDate>\n`;
			return `\t\t<item>
\t\t\t<title>${esc(p.title)}</title>
\t\t\t<link>${url}</link>
\t\t\t<guid isPermaLink="true">${url}</guid>
${pub}\t\t\t<category>${esc(p.tag)}</category>
\t\t\t<description>${esc(metaDescription(p.seo_description ?? p.excerpt, 300))}</description>
\t\t</item>`;
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
\t<channel>
\t\t<title>Rōmy Blog: Major Gifts, Donor Stewardship &amp; Prospect Research</title>
\t\t<link>${SITE_URL}/blog</link>
\t\t<atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
\t\t<description>Field notes and research for small-nonprofit fundraisers from Rōmy, AI donor intelligence for small nonprofits.</description>
\t\t<language>en-us</language>
${items}
\t</channel>
</rss>
`;
	return new Response(body, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
