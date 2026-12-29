import { getAllPosts, postPath } from '$lib/content';
import { absoluteUrl } from '$lib/seo';
import { xmlEscape } from '$lib/xml';

export const prerender = true;

export async function GET() {
	const posts = await getAllPosts();
	const items = posts.map((post) => {
		const url = xmlEscape(absoluteUrl(postPath(post)));
		const date = new Date(post.date);
		return [
			'\t\t<item>',
			`\t\t\t<title>${xmlEscape(post.title)}</title>`,
			`\t\t\t<link>${url}</link>`,
			`\t\t\t<guid isPermaLink="true">${url}</guid>`,
			isNaN(date.getTime()) ? null : `\t\t\t<pubDate>${date.toUTCString()}</pubDate>`,
			`\t\t\t<category>${xmlEscape(post.tag)}</category>`,
			`\t\t\t<description>${xmlEscape(post.excerpt)}</description>`,
			'\t\t</item>'
		]
			.filter(Boolean)
			.join('\n');
	});

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog</title>
		<link>${absoluteUrl('/blog')}</link>
		<atom:link href="${absoluteUrl('/rss.xml')}" rel="self" type="application/rss+xml" />
		<description>Technical deep-dives, research findings, and perspectives on nonprofit fundraising and AI donor intelligence.</description>
		<language>en-us</language>
${items.join('\n')}
	</channel>
</rss>
`;

	return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
