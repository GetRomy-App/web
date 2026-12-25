import { getAllPosts, type PostMeta } from '$lib/content';
import intro from '$lib/llms-intro.md?raw';
import { absoluteUrl } from '$lib/seo';

export const prerender = true;

function section(heading: string, posts: PostMeta[], base: string): string {
	const links = posts.map(
		(p) => `- [${p.title}](${absoluteUrl(`${base}/${p.slug}`)}): ${p.seo_description}`
	);
	return `## ${heading}\n\n${links.join('\n')}`;
}

/** Hand-written intro plus a generated post index, so new posts are always listed. */
export async function GET() {
	const posts = await getAllPosts();
	const blog = posts.filter((p) => !p.has_benchmarks);

	const body = [
		intro.trim(),
		section(
			'Research',
			posts.filter((p) => p.has_benchmarks),
			'/labs/blog'
		),
		section(
			'Guides and industry analysis',
			blog.filter((p) => p.tag !== 'Field Notes'),
			'/blog'
		),
		section(
			'Field notes',
			blog.filter((p) => p.tag === 'Field Notes'),
			'/blog'
		)
	].join('\n\n');

	return new Response(`${body}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
