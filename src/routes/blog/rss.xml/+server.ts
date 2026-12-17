import { getAllPosts } from '$lib/content';
import { SITE_URL, SITE_NAME, clip } from '$lib/seo';

export const prerender = true;

function esc(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

export async function GET() {
	const posts = await getAllPosts();
	const items = posts
		.map((p) => {
			const url = p.has_benchmarks
				? `${SITE_URL}/labs/blog/${p.slug}`
				: `${SITE_URL}/blog/${p.slug}`;
			const date = new Date(p.date);
			return `\t\t<item>
\t\t\t<title>${esc(p.title)}</title>
\t\t\t<link>${url}</link>
\t\t\t<guid isPermaLink="true">${url}</guid>
\t\t\t<pubDate>${isNaN(date.getTime()) ? '' : date.toUTCString()}</pubDate>
\t\t\t<category>${esc(p.tag)}</category>
\t\t\t<description>${esc(p.description || clip(p.excerpt, 400))}</description>
\t\t</item>`;
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
\t<channel>
\t\t<title>${SITE_NAME} Blog — Nonprofit Fundraising &amp; Donor Research</title>
\t\t<link>${SITE_URL}/blog</link>
\t\t<atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
\t\t<description>Field notes and research on major gift fundraising, donor stewardship, prospect research, and AI donor intelligence for small nonprofits.</description>
\t\t<language>en-us</language>
\t\t<image>
\t\t\t<url>${SITE_URL}/icon-logo.png</url>
\t\t\t<title>${SITE_NAME} Blog</title>
\t\t\t<link>${SITE_URL}/blog</link>
\t\t</image>
${items}
\t</channel>
</rss>
`;
	return new Response(body, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
