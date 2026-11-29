import { getAllPosts } from '$lib/content';
import { DEFAULT_DESCRIPTION, LOGO_URL, SITE_URL, plainText } from '$lib/seo';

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
		.filter((p) => p.date)
		.map((p) => {
			const link = `${SITE_URL}${p.has_benchmarks ? '/labs/blog/' : '/blog/'}${p.slug}`;
			return [
				'\t\t<item>',
				`\t\t\t<title>${esc(p.title)}</title>`,
				`\t\t\t<link>${link}</link>`,
				`\t\t\t<guid isPermaLink="true">${link}</guid>`,
				`\t\t\t<pubDate>${new Date(p.date).toUTCString()}</pubDate>`,
				p.tag ? `\t\t\t<category>${esc(p.tag)}</category>` : null,
				`\t\t\t<description>${esc(plainText(p.description ?? p.excerpt))}</description>`,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		});

	const lastBuild = posts[0]?.date
		? new Date(posts[0].date).toUTCString()
		: new Date().toUTCString();

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog — Major Gift Fundraising &amp; Donor Intelligence</title>
		<link>${SITE_URL}/blog</link>
		<atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
		<description>${esc(DEFAULT_DESCRIPTION)}</description>
		<language>en-us</language>
		<lastBuildDate>${lastBuild}</lastBuildDate>
		<image>
			<url>${LOGO_URL}</url>
			<title>Rōmy</title>
			<link>${SITE_URL}</link>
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
