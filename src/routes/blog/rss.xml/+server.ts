import { getAllPosts } from '$lib/content';
import { SITE_URL, clampDescription } from '$lib/seo';

export const prerender = true;

function esc(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

export async function GET() {
	const posts = await getAllPosts();
	const items = posts
		.map((p) => {
			const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
			const date = new Date(p.date);
			return [
				'\t\t<item>',
				`\t\t\t<title>${esc(p.title)}</title>`,
				`\t\t\t<link>${url}</link>`,
				`\t\t\t<guid isPermaLink="true">${url}</guid>`,
				isNaN(date.getTime()) ? null : `\t\t\t<pubDate>${date.toUTCString()}</pubDate>`,
				p.tag ? `\t\t\t<category>${esc(p.tag)}</category>` : null,
				...p.keywords.map((k) => `\t\t\t<category>${esc(k)}</category>`),
				`\t\t\t<description>${esc(clampDescription(p.seo_description || p.excerpt, 400))}</description>`,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog — Nonprofit Fundraising &amp; Prospect Research</title>
		<link>${SITE_URL}/blog</link>
		<atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
		<description>Field notes on major gift fundraising, prospect research, donor stewardship and wealth screening for small nonprofits.</description>
		<language>en-us</language>
		<image>
			<url>${SITE_URL}/icon-logo.png</url>
			<title>Rōmy Blog — Nonprofit Fundraising &amp; Prospect Research</title>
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
