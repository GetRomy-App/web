import { getAllPosts, getPost, postPath } from '$lib/content';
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

function cdata(value: string): string {
	return `<![CDATA[${value.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
}

export async function GET() {
	const metas = await getAllPosts();
	const posts = await Promise.all(metas.map((m) => getPost(m.slug)));

	const items = posts
		.filter((p): p is NonNullable<typeof p> => Boolean(p))
		.map((p) => {
			const url = SITE_URL + postPath(p);
			const date = new Date(p.date);
			return [
				'\t\t<item>',
				`\t\t\t<title>${esc(p.title)}</title>`,
				`\t\t\t<link>${url}</link>`,
				`\t\t\t<guid isPermaLink="true">${url}</guid>`,
				isNaN(date.getTime()) ? null : `\t\t\t<pubDate>${date.toUTCString()}</pubDate>`,
				p.tag ? `\t\t\t<category>${esc(p.tag)}</category>` : null,
				...p.keywords.slice(0, 5).map((k) => `\t\t\t<category>${esc(k)}</category>`),
				`\t\t\t<description>${esc(p.description)}</description>`,
				`\t\t\t<content:encoded>${cdata(p.content)}</content:encoded>`,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		});

	const newest = metas[0]?.date ? new Date(metas[0].date).toUTCString() : new Date().toUTCString();

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
	<channel>
		<title>Rōmy Blog — Major Gift Fundraising &amp; Prospect Research</title>
		<link>${SITE_URL}/blog</link>
		<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
		<description>Field notes and research on major gift fundraising, donor stewardship and AI prospect research for small nonprofits.</description>
		<language>en-us</language>
		<lastBuildDate>${newest}</lastBuildDate>
		<image>
			<url>${SITE_URL}/web-app-manifest-192x192.png</url>
			<title>Rōmy Blog</title>
			<link>${SITE_URL}/blog</link>
		</image>
${items.join('\n')}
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
