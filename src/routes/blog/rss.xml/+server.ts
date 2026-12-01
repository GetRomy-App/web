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

/** RSS 2.0 feed of blog + labs posts — helps discovery, syndication and fast indexing. */
export async function GET() {
	const posts = await getAllPosts();
	const items = posts
		.filter((p) => !isNaN(new Date(p.date).getTime()))
		.map((p) => {
			const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog/' : '/blog/'}${p.slug}`;
			return [
				'\t\t<item>',
				`\t\t\t<title>${esc(p.title)}</title>`,
				`\t\t\t<link>${url}</link>`,
				`\t\t\t<guid isPermaLink="true">${url}</guid>`,
				`\t\t\t<pubDate>${new Date(p.date).toUTCString()}</pubDate>`,
				p.tag ? `\t\t\t<category>${esc(p.tag)}</category>` : null,
				`\t\t\t<description>${esc(p.excerpt.replace(/\s+/g, ' ').trim())}</description>`,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		});

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog</title>
		<link>${SITE_URL}/blog</link>
		<atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
		<description>Field notes and research on major gift fundraising, donor stewardship and AI prospect research for small nonprofits.</description>
		<language>en-us</language>
		<image>
			<url>${SITE_URL}/icon-logo.png</url>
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
