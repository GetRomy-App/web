import { getAllPosts } from '$lib/content';
import { absoluteUrl } from '$lib/seo';

export const prerender = true;

function xmlEscape(value: string): string {
	return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function GET() {
	const posts = await getAllPosts();
	const items = posts
		.map((post) => {
			const base = post.has_benchmarks ? '/labs/blog' : '/blog';
			const url = xmlEscape(absoluteUrl(`${base}/${post.slug}`));
			return `		<item>
			<title>${xmlEscape(post.title)}</title>
			<link>${url}</link>
			<guid isPermaLink="true">${url}</guid>
			<pubDate>${new Date(post.date).toUTCString()}</pubDate>
			<description>${xmlEscape(post.seo_description)}</description>
		</item>`;
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog</title>
		<link>${absoluteUrl('/blog')}</link>
		<description>Writing on nonprofit fundraising, prospect research, and AI donor intelligence.</description>
		<language>en-us</language>
		<atom:link href="${absoluteUrl('/rss.xml')}" rel="self" type="application/rss+xml" />
${items}
	</channel>
</rss>
`;
	return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
