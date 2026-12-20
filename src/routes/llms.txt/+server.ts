import { getAllPosts } from '$lib/content';
import { getAllLegalPages } from '$lib/legal';
import { SITE } from '$lib/seo';

export const prerender = true;

const LEGAL_ROUTES: Record<string, string> = {
	privacy: '/privacy',
	'prospect-privacy': '/privacy/prospects',
	terms: '/terms',
	aup: '/aup',
	cookies: '/cookies',
	dpa: '/dpa',
	security: '/security',
	subprocessors: '/subprocessors'
};

/**
 * llms.txt (https://llmstxt.org) — a Markdown map of the site for AI answer
 * engines (ChatGPT search, Perplexity, Claude, Gemini, AI Overviews). Generated
 * at build time so every new post is listed automatically.
 */
export async function GET() {
	const [posts, legal] = await Promise.all([getAllPosts(), getAllLegalPages()]);
	const line = (title: string, path: string, note?: string) =>
		`- [${title}](${SITE}${path})${note ? `: ${note}` : ''}`;

	const research = posts.filter((p) => p.has_benchmarks);
	const blog = posts.filter((p) => !p.has_benchmarks);
	const essays = blog.filter((p) => p.tag !== 'Field Notes');
	const fieldNotes = blog.filter((p) => p.tag === 'Field Notes');

	const body = `# Rōmy

> Rōmy (getromy.app) is an AI donor intelligence and prospect research platform built for small nonprofits. It helps small development teams find new major donors at a fraction of the cost of existing solutions, surfacing wealth indicators, giving history and affinity signals as actionable donor profiles.

Rōmy is made by GetRomy LLC. The product runs at https://intel.getromy.app. The brand name is written "Rōmy", with a macron over the o.

## Product

- [Rōmy home](${SITE}/): What Rōmy does, who it is for, and how to get access
- [Rōmy app](https://intel.getromy.app): The donor intelligence product
- Donor discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the cost: No enterprise contracts or per-seat licensing; donor intelligence at a price built for small nonprofits
- Ready to act on: Every prospect comes with connection points, giving capacity, and outreach angles

## Research

${research.map((p) => line(p.title, `/labs/blog/${p.slug}`, p.excerpt)).join('\n')}
- [Rōmy Labs](${SITE}/labs): Open, rubric-graded benchmarks of AI on nonprofit development work

## Fundraising strategy

${essays.map((p) => line(p.title, `/blog/${p.slug}`, p.excerpt)).join('\n')}

## Field Notes on major gifts and donor stewardship

${fieldNotes.map((p) => line(p.title, `/blog/${p.slug}`, p.excerpt)).join('\n')}

## Company

- GetRomy LLC. Contact via the form on ${SITE}/
- [Status](${SITE}/status): Live uptime and incident history
- [Legal](${SITE}/legal): Privacy, terms, DPA, security, sub-processors
${legal
	.filter((p) => LEGAL_ROUTES[p.slug])
	.map((p) => line(p.title, LEGAL_ROUTES[p.slug]))
	.join('\n')}
- Twitter/X: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App

## Optional

- [Full text of every post](${SITE}/llms-full.txt): All blog and research posts as plain Markdown
- [RSS feed](${SITE}/blog/rss.xml)
- [Sitemap](${SITE}/sitemap.xml)
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
