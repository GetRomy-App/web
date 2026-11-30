import { getAllPosts } from '$lib/content';
import { SITE, LOGO, postPath, xmlEscape } from '$lib/seo';

export const prerender = true;

export async function GET() {
	const posts = await getAllPosts();
	const newest = posts[0]?.date ? new Date(posts[0].date).toUTCString() : new Date().toUTCString();

	const items = posts
		.map((p) => {
			const url = SITE + postPath(p);
			const categories = [p.tag, ...p.keywords.split(',')]
				.map((c) => c.trim())
				.filter(Boolean)
				.map((c) => `\t\t\t<category>${xmlEscape(c)}</category>`)
				.join('\n');
			return [
				'\t\t<item>',
				`\t\t\t<title>${xmlEscape(p.title)}</title>`,
				`\t\t\t<link>${url}</link>`,
				`\t\t\t<guid isPermaLink="true">${url}</guid>`,
				p.date ? `\t\t\t<pubDate>${new Date(p.date).toUTCString()}</pubDate>` : '',
				`\t\t\t<description>${xmlEscape(p.excerpt || p.seo_description)}</description>`,
				categories,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog — Nonprofit Fundraising, Major Gifts &amp; Prospect Research</title>
		<link>${SITE}/blog</link>
		<atom:link href="${SITE}/blog/rss.xml" rel="self" type="application/rss+xml" />
		<description>Field notes on major gift fundraising, donor stewardship, planned giving, and AI prospect research for small nonprofits.</description>
		<language>en-us</language>
		<lastBuildDate>${newest}</lastBuildDate>
		<image>
			<url>${LOGO}</url>
			<title>Rōmy Blog</title>
			<link>${SITE}/blog</link>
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
