import { getAllPosts } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

function esc(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function rfc822(value: string): string {
	const d = new Date(value);
	return isNaN(d.getTime()) ? new Date(0).toUTCString() : d.toUTCString();
}

/** RSS 2.0 feed of every post (blog + labs). Linked from <head> site-wide. */
export async function GET() {
	const posts = await getAllPosts();

	const items = posts
		.map((p) => {
			const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
			return `		<item>
			<title>${esc(p.title)}</title>
			<link>${url}</link>
			<guid isPermaLink="true">${url}</guid>
			<pubDate>${rfc822(p.date)}</pubDate>
			<category>${esc(p.tag)}</category>
			<description>${esc(p.excerpt)}</description>
		</item>`;
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog — Major Gift Fundraising &amp; Donor Research</title>
		<link>${SITE_URL}/blog</link>
		<atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
		<description>Field notes and research for small nonprofit fundraisers: major gifts, donor stewardship, planned giving, prospect research and AI donor intelligence.</description>
		<language>en-us</language>
		<lastBuildDate>${rfc822(posts[0]?.date ?? '')}</lastBuildDate>
		<image>
			<url>${SITE_URL}/icon-logo.png</url>
			<title>Rōmy Blog — Major Gift Fundraising &amp; Donor Research</title>
			<link>${SITE_URL}/blog</link>
		</image>
${items}
	</channel>
</rss>
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
