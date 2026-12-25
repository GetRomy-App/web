import { getAllPosts } from '$lib/content';
import { absoluteUrl, xmlEscape } from '$lib/seo';

export const prerender = true;

export async function GET() {
	const posts = await getAllPosts();

	const items = posts
		.map((post) => {
			const url = xmlEscape(
				absoluteUrl(`${post.has_benchmarks ? '/labs/blog' : '/blog'}/${post.slug}`)
			);
			const date = new Date(post.date);
			return [
				'\t\t<item>',
				`\t\t\t<title>${xmlEscape(post.title)}</title>`,
				`\t\t\t<link>${url}</link>`,
				`\t\t\t<guid isPermaLink="true">${url}</guid>`,
				isNaN(date.getTime()) ? null : `\t\t\t<pubDate>${date.toUTCString()}</pubDate>`,
				post.tag ? `\t\t\t<category>${xmlEscape(post.tag)}</category>` : null,
				`\t\t\t<description>${xmlEscape(post.seo_description)}</description>`,
				'\t\t</item>'
			]
				.filter(Boolean)
				.join('\n');
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog</title>
		<link>${absoluteUrl('/blog')}</link>
		<description>Major gifts, donor stewardship, prospect research and AI for small nonprofits.</description>
		<language>en-us</language>
		<atom:link href="${absoluteUrl('/rss.xml')}" rel="self" type="application/rss+xml" />
${items}
	</channel>
</rss>
`;

	return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
