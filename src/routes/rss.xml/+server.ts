import { getAllPosts } from '$lib/content';
import { BLOG_DESCRIPTION, SITE } from '$lib/seo';

export const prerender = true;

function xmlEscape(value: string): string {
	return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function GET() {
	const posts = await getAllPosts();

	const items = posts.map((p) => {
		const url = `${SITE}${p.has_benchmarks ? '/labs' : ''}/blog/${p.slug}`;
		return `		<item>
			<title>${xmlEscape(p.title)}</title>
			<link>${url}</link>
			<guid isPermaLink="true">${url}</guid>
			<pubDate>${new Date(p.date).toUTCString()}</pubDate>
			<category>${xmlEscape(p.tag)}</category>
			<description>${xmlEscape(p.seo_description)}</description>
		</item>`;
	});

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Rōmy Blog</title>
		<link>${SITE}/blog</link>
		<description>${xmlEscape(BLOG_DESCRIPTION)}</description>
		<language>en-us</language>
		<atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
${items.join('\n')}
	</channel>
</rss>
`;

	return new Response(body, { headers: { 'Content-Type': 'application/rss+xml' } });
}
