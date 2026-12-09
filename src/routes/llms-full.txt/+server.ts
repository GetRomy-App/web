import { getAllPosts, getPost } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/**
 * llms-full.txt (https://llmstxt.org) — a plain-text index plus the full Markdown
 * of every article, for AI answer engines (ChatGPT, Claude, Perplexity, Gemini,
 * Google AI Overviews). Generated at build time so new posts appear automatically.
 */
export async function GET() {
	const metas = await getAllPosts();
	const posts = (await Promise.all(metas.map((m) => getPost(m.slug)))).filter(
		(p): p is NonNullable<typeof p> => p !== null
	);

	const urlFor = (p: { slug: string; has_benchmarks: boolean }) =>
		`${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;

	const index = posts
		.map((p) => `- [${p.title}](${urlFor(p)}): ${p.seo_description || p.excerpt}`)
		.join('\n');

	const sections = posts.map((p) =>
		// The body already opens with "# Title"; prefix source metadata.
		[
			'---',
			`source: ${urlFor(p)}`,
			`published: ${p.date}`,
			`section: ${p.tag}`,
			p.keywords.length ? `topics: ${p.keywords.join(', ')}` : null,
			'---',
			'',
			p.markdown
		]
			.filter((l) => l !== null)
			.join('\n')
	);

	const body = `# Rōmy — full article archive

> Rōmy is an AI donor intelligence and prospect research platform that helps small nonprofits find new major donors at a fraction of the cost of existing solutions. This file contains every article published on ${SITE_URL}, in Markdown.

Product overview: ${SITE_URL}/llms.txt

## Articles

${index}

${sections.join('\n\n')}
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
