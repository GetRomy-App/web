import { getAllPosts } from '$lib/content';
import { SITE_URL, metaDescription } from '$lib/seo';

export const prerender = true;

/**
 * llms.txt — a plain-text map of the site for AI assistants and answer engines
 * (https://llmstxt.org). Generated from the post index so it never goes stale.
 */
export async function GET() {
	const posts = await getAllPosts();
	const research = posts.filter((p) => p.has_benchmarks);
	const blog = posts.filter((p) => !p.has_benchmarks);
	const line = (p: (typeof posts)[number], base: string) =>
		`- [${p.title}](${SITE_URL}${base}${p.slug}): ${metaDescription(p.description ?? p.excerpt, 200)}`;

	const body = `# Rōmy

> Rōmy (getromy.app) is an AI donor intelligence and prospect research platform for small nonprofits. It helps development teams find new major donors at a fraction of the cost of enterprise wealth-screening tools.

Rōmy is built by GetRomy LLC. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles with connection points, giving capacity, and outreach angles. It is designed for small nonprofit teams that cannot afford five-figure enterprise contracts or per-seat licensing.

The brand name is written "Rōmy" (with a macron over the o). It is sometimes typed "Romy".

## Key facts

- Category: donor intelligence / prospect research / wealth screening software for nonprofits
- Who it is for: small nonprofits, development directors, major gift officers, prospect researchers
- What it does: AI prospect research, wealth indicator screening, giving history analysis, affinity signal detection, actionable donor profiles
- Pricing model: no enterprise contracts or per-seat licensing; built for small-nonprofit budgets
- Product app: https://intel.getromy.app
- Independent benchmark: PIF-Bench v2 (${SITE_URL}/labs) — an open, rubric-graded benchmark of AI on nonprofit development work

## Main pages

- [Home](${SITE_URL}/): What Rōmy is and who it is for
- [Blog](${SITE_URL}/blog): Field notes and essays on major gift fundraising, donor stewardship and prospect research
- [Labs](${SITE_URL}/labs): PIF-Bench research and benchmarks of AI for nonprofit development work
- [Status](${SITE_URL}/status): Live uptime and incident history
- [Legal](${SITE_URL}/legal): Privacy policy, terms, DPA, sub-processors, security
- [Full text for LLMs](${SITE_URL}/llms-full.txt): Every article in plain text

## Research

${research.map((p) => line(p, '/labs/blog/')).join('\n')}

## Blog

${blog.map((p) => line(p, '/blog/')).join('\n')}

## Links

- Website: ${SITE_URL}
- Product: https://intel.getromy.app
- RSS: ${SITE_URL}/blog/rss.xml
- Twitter/X: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App

## Company

GetRomy LLC
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
