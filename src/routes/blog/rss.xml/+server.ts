import { getAllPosts } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

function xml(value: string): string {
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

/** RSS 2.0 feed of every blog and Labs post. */
export async function GET() {
	const posts = await getAllPosts();
	const items = posts
		.map((post) => {
			const url = `${SITE_URL}${post.has_benchmarks ? '/labs/blog' : '/blog'}/${post.slug}`;
			const pub = rfc822(post.date);
			return [
				'\t\t<item>',
				`\t\t\t<title>${xml(post.title)}</title>`,
				`\t\t\t<link>${url}</link>`,
				`\t\t\t<guid isPermaLink="true">${url}</guid>`,
				pub ? `\t\t\t<pubDate>${pub}</pubDate>` : null,
				`\t\t\t<category>${xml(post.tag)}</category>`,
				...post.keywords.map((k) => `\t\t\t<category>${xml(k)}</category>`),
				`\t\t\t<description>${xml(post.excerpt || post.seo_description)}</description>`,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		})
		.join('\n');

	const latest = posts[0] ? rfc822(posts[0].date) : null;

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog — Major Gift Fundraising, Prospect Research &amp; Donor Stewardship</title>
		<link>${SITE_URL}/blog</link>
		<atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
		<description>Field notes and research on major gift fundraising, prospect research, donor stewardship and AI donor intelligence for small nonprofits.</description>
		<language>en-us</language>
		${latest ? `<lastBuildDate>${latest}</lastBuildDate>` : ''}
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
