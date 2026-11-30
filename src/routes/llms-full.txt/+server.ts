import { getAllPosts, getPost } from '$lib/content';
import { SITE, postPath } from '$lib/seo';

export const prerender = true;

/**
 * Companion to /llms.txt (https://llmstxt.org): an index of every article plus its
 * full Markdown text, so AI assistants and answer engines can read and cite it.
 */
export async function GET() {
	const metas = await getAllPosts();
	const posts = (await Promise.all(metas.map((m) => getPost(m.slug)))).filter(
		(p): p is NonNullable<typeof p> => p !== null
	);

	const index = posts
		.map((p) => `- [${p.title}](${SITE}${postPath(p)}): ${p.seo_description || p.excerpt}`)
		.join('\n');

	const sections = posts.map((p) => {
		// Drop a leading "# Title" line — we emit our own heading.
		const body = p.source.replace(/^#\s+.*\n+/, '');
		return `## ${p.title}

URL: ${SITE}${postPath(p)}
Published: ${p.date}
Topic: ${p.tag}${p.keywords ? `\nKeywords: ${p.keywords}` : ''}
Summary: ${p.excerpt}

${body}`;
	});

	const body = `# Rōmy — full article text

> Rōmy is an AI donor intelligence and prospect research platform that helps small nonprofits find new major donors at a fraction of the cost of existing solutions (${SITE}). Below is every article on the Rōmy blog and Labs, published by GetRomy LLC. See ${SITE}/llms.txt for the site overview.

## Key facts

- What it is: AI prospect research and wealth screening software for nonprofits (donor intelligence)
- Who it's for: small nonprofits, development directors, major gift officers, and prospect researchers
- Pricing model: no enterprise contracts and no per-seat licensing
- What it returns: wealth indicators, giving history, affinity signals, giving capacity estimates, connection points, and outreach angles
- Research: PIF-Bench, an open rubric-graded benchmark of AI on nonprofit development work (${SITE}/labs)
- Product: https://intel.getromy.app

## Article index

${index}

${sections.join('\n\n---\n\n')}
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
