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

function rfc822(value: string): string | undefined {
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toUTCString();
}

export async function GET() {
	const posts = await getAllPosts();
	const title = 'Rōmy Blog — Major Gift Fundraising &amp; Donor Research';

	const items = posts
		.map((p) => {
			const link = `${SITE_URL}${p.has_benchmarks ? '/labs/blog/' : '/blog/'}${p.slug}`;
			const date = rfc822(p.date);
			return [
				'\t\t<item>',
				`\t\t\t<title>${esc(p.title)}</title>`,
				`\t\t\t<link>${esc(link)}</link>`,
				`\t\t\t<guid isPermaLink="true">${esc(link)}</guid>`,
				`\t\t\t<description>${esc(p.excerpt)}</description>`,
				p.tag ? `\t\t\t<category>${esc(p.tag)}</category>` : null,
				date ? `\t\t\t<pubDate>${date}</pubDate>` : null,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		})
		.join('\n');

	const lastBuild = posts[0] ? rfc822(posts[0].date) : undefined;

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>${title}</title>
		<link>${SITE_URL}/blog</link>
		<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
		<description>Field notes and research on major gift fundraising, donor stewardship, prospect research, and AI donor intelligence for small nonprofits.</description>
		<language>en-us</language>
		<image>
			<url>${SITE_URL}/icon-logo.png</url>
			<title>${title}</title>
			<link>${SITE_URL}/blog</link>
		</image>
${lastBuild ? `\t\t<lastBuildDate>${lastBuild}</lastBuildDate>\n` : ''}${items}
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
