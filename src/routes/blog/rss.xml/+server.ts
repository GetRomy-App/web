import { getAllPosts } from '$lib/content';
import { SITE, BRAND, DEFAULT_IMAGE } from '$lib/seo';

export const prerender = true;

function esc(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function rfc822(date: string): string | undefined {
	const d = new Date(date);
	return isNaN(d.getTime()) ? undefined : d.toUTCString();
}

/** RSS 2.0 feed of every published post (blog + labs) — feed readers, aggregators and AI crawlers all discover new posts here. */
export async function GET() {
	const posts = await getAllPosts();
	const items = posts
		.map((p) => {
			const url = `${SITE}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
			const pub = rfc822(p.date);
			return [
				'\t\t<item>',
				`\t\t\t<title>${esc(p.title)}</title>`,
				`\t\t\t<link>${esc(url)}</link>`,
				`\t\t\t<guid isPermaLink="true">${esc(url)}</guid>`,
				pub ? `\t\t\t<pubDate>${pub}</pubDate>` : null,
				p.tag ? `\t\t\t<category>${esc(p.tag)}</category>` : null,
				`\t\t\t<description>${esc(p.excerpt)}</description>`,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		})
		.join('\n');

	const latest = posts[0] ? rfc822(posts[0].date) : undefined;

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>${esc(`${BRAND} Blog — Major Gifts, Donor Research & Nonprofit Fundraising`)}</title>
		<link>${SITE}/blog</link>
		<atom:link href="${SITE}/blog/rss.xml" rel="self" type="application/rss+xml" />
		<description>Field notes and research on major gift fundraising, donor stewardship, prospect research and AI for small nonprofit development teams.</description>
		<language>en-us</language>
		${latest ? `<lastBuildDate>${latest}</lastBuildDate>` : ''}
		<image>
			<url>${DEFAULT_IMAGE}</url>
			<title>${esc(`${BRAND} Blog`)}</title>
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
