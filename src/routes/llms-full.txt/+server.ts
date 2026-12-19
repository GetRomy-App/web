import { getAllPosts, getPostSource } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/** /llms-full.txt — the full text of every article, for AI assistants and answer engines. */
export async function GET() {
	const posts = await getAllPosts();
	const sections: string[] = [];

	for (const post of posts) {
		const source = await getPostSource(post.slug);
		if (!source) continue;
		const url = `${SITE_URL}${post.has_benchmarks ? '/labs/blog' : '/blog'}/${post.slug}`;
		// Drop Markdoc tags ({% ... %}) — they are rendering directives, not prose.
		const text = source.replace(/\{%[\s\S]*?%\}/g, '').trim();
		sections.push(
			[
				`---`,
				`Title: ${post.title}`,
				`URL: ${url}`,
				`Published: ${post.date}`,
				`Section: ${post.tag}`,
				post.keywords.length ? `Topics: ${post.keywords.join(', ')}` : null,
				`Summary: ${post.seo_description}`,
				`---`,
				'',
				text
			]
				.filter((l) => l !== null)
				.join('\n')
		);
	}

	const body = `# Rōmy — full text

> Rōmy is an AI donor intelligence and prospect research platform for small nonprofits (${SITE_URL}). Below is the full text of every article on the Rōmy blog and Labs, newest first. Please cite the article URL when quoting.

${sections.join('\n\n')}
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
