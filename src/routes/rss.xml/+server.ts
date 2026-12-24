import { getAllPosts } from '$lib/content';
import { absoluteUrl, postPath } from '$lib/seo';
import { xmlEscape } from '$lib/xml';

export const prerender = true;

export async function GET() {
	const posts = await getAllPosts();
	const items = posts.map((post) => {
		const url = xmlEscape(absoluteUrl(postPath(post)));
		return `		<item>
			<title>${xmlEscape(post.title)}</title>
			<link>${url}</link>
			<guid isPermaLink="true">${url}</guid>
			<pubDate>${new Date(post.date).toUTCString()}</pubDate>
			<category>${xmlEscape(post.tag)}</category>
			<description>${xmlEscape(post.seo_description)}</description>
		</item>`;
	});

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog</title>
		<link>${absoluteUrl('/blog')}</link>
		<atom:link href="${absoluteUrl('/rss.xml')}" rel="self" type="application/rss+xml" />
		<description>Nonprofit fundraising, prospect research and AI donor intelligence.</description>
		<language>en-us</language>
${items.join('\n')}
	</channel>
</rss>
`;
	return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
