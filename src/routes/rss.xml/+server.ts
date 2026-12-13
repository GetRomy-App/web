import { getAllPosts } from '$lib/content';
import { SITE } from '$lib/seo';

export const prerender = true;

function esc(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function rfc822(date: string): string | null {
	const d = new Date(date);
	return isNaN(d.getTime()) ? null : d.toUTCString();
}

export async function GET() {
	const posts = await getAllPosts();
	const latest = posts.map((p) => rfc822(p.date)).find(Boolean);

	const items = posts
		.map((p) => {
			const url = `${SITE}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
			const pub = rfc822(p.date);
			return [
				'\t\t<item>',
				`\t\t\t<title>${esc(p.title)}</title>`,
				`\t\t\t<link>${url}</link>`,
				`\t\t\t<guid isPermaLink="true">${url}</guid>`,
				`\t\t\t<description>${esc(p.excerpt)}</description>`,
				p.tag ? `\t\t\t<category>${esc(p.tag)}</category>` : null,
				pub ? `\t\t\t<pubDate>${pub}</pubDate>` : null,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog — Major Gift Fundraising &amp; AI Prospect Research</title>
		<link>${SITE}/blog</link>
		<atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
		<description>Field notes on major gift fundraising and donor relationships, plus research on AI prospect research for small nonprofits, from Rōmy.</description>
		<language>en-us</language>
		${latest ? `<lastBuildDate>${latest}</lastBuildDate>` : ''}
		<image>
			<url>${SITE}/icon-logo.png</url>
			<title>Rōmy Blog — Major Gift Fundraising &amp; AI Prospect Research</title>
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
