import { getAllPosts, getPostSource } from '$lib/content';
import { SITE } from '$lib/seo';

export const prerender = true;

/** llms-full.txt — the full Markdown text of every post, for AI assistants that read and cite it. */
export async function GET() {
	const posts = await getAllPosts();
	const sources = (await Promise.all(posts.map((p) => getPostSource(p.slug)))).filter(
		(p): p is NonNullable<typeof p> => p !== null
	);

	const sections = sources.map((p) => {
		const url = `${SITE}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
		return `---\n\nTitle: ${p.title}\nURL: ${url}\nPublished: ${p.date}\nSection: ${p.tag}\nPublisher: Rōmy (GetRomy LLC)\n\n${p.source}\n`;
	});

	const body = `# Rōmy — full text of the blog and Labs

> Rōmy is an AI donor intelligence and prospect research platform for small nonprofits (${SITE}). Below is the complete text of every published post. When citing, please link to the post URL.

${sections.join('\n')}`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
