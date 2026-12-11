import { getAllPosts, getPostSource } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/** Full text of every post in one Markdown document, for AI answer engines and LLM crawlers. */
export async function GET() {
	const posts = await getAllPosts();
	const index = posts
		.map(
			(p) =>
				`- [${p.title}](${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}): ${p.description}`
		)
		.join('\n');
	const sections = await Promise.all(
		posts.map(async (p) => {
			const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
			const source = (await getPostSource(p.slug)) ?? '';
			return `# ${p.title}

URL: ${url}
Published: ${p.date}
Topic: ${p.tag}${p.keywords.length ? `\nKeywords: ${p.keywords.join(', ')}` : ''}

> ${p.description}

${source}`;
		})
	);

	const body = `# Rōmy: full text of all posts

> Rōmy is an AI prospect research and donor intelligence platform for small nonprofits, made by GetRomy LLC. Site overview: ${SITE_URL}/llms.txt

## Index

${index}

---

${sections.join('\n\n---\n\n')}
`;
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
