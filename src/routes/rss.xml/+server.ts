import { getAllPosts } from '$lib/content';
import { SITE_URL, plainText } from '$lib/seo';

export const prerender = true;

function esc(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function postUrl(slug: string, labs: boolean): string {
	return labs ? `${SITE_URL}/labs/blog/${slug}` : `${SITE_URL}/blog/${slug}`;
}

export async function GET() {
	const posts = await getAllPosts();
	const lastBuild = posts[0]?.date
		? new Date(posts[0].date).toUTCString()
		: new Date().toUTCString();

	const items = posts
		.map((p) => {
			const url = postUrl(p.slug, p.has_benchmarks);
			const date = new Date(p.date);
			return [
				'\t\t<item>',
				`\t\t\t<title>${esc(p.title)}</title>`,
				`\t\t\t<link>${url}</link>`,
				`\t\t\t<guid isPermaLink="true">${url}</guid>`,
				isNaN(date.getTime()) ? null : `\t\t\t<pubDate>${date.toUTCString()}</pubDate>`,
				p.tag ? `\t\t\t<category>${esc(p.tag)}</category>` : null,
				`\t\t\t<description>${esc(plainText(p.excerpt))}</description>`,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog — Nonprofit Fundraising, Prospect Research &amp; Major Gifts</title>
		<link>${SITE_URL}/blog</link>
		<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
		<description>Field notes and research on nonprofit fundraising, donor stewardship, major gifts, prospect research, and purpose-built AI for small development teams.</description>
		<language>en-us</language>
		<lastBuildDate>${lastBuild}</lastBuildDate>
		<image>
			<url>${SITE_URL}/icon-logo.png</url>
			<title>Rōmy Blog</title>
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
