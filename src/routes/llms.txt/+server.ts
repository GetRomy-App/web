import { getAllPosts, postPath } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/**
 * llms.txt (https://llmstxt.org) — a plain-text map of the site for AI assistants and
 * answer engines. Generated at build time so every new post is listed automatically.
 */
export async function GET() {
	const posts = await getAllPosts();
	const blog = posts.filter((p) => !p.has_benchmarks);
	const labs = posts.filter((p) => p.has_benchmarks);

	const line = (p: (typeof posts)[number]) =>
		`- [${p.title}](${SITE_URL}${postPath(p)}): ${p.description}`;

	const body = `# Rōmy

> Rōmy is a donor intelligence and AI prospect research platform that helps small nonprofits find new major donors at a fraction of the cost of enterprise wealth screening.

Rōmy is built for small nonprofit development teams — development directors, major gift officers and prospect researchers at organizations that can't justify five-figure wealth-screening contracts. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals, then distills them into actionable donor profiles with connection points, giving capacity, and outreach angles.

## Key facts

- What it is: AI donor intelligence / prospect research / wealth screening software for nonprofits
- Who it's for: small nonprofits and their development teams
- Core features: donor discovery, wealth indicator screening, giving history analysis, affinity signal detection, actionable donor profiles
- Pricing model: no enterprise contracts or per-seat licensing — priced for small teams
- Research: PIF-Bench v2, an open, rubric-graded benchmark of AI on nonprofit development work (${SITE_URL}/labs)
- Company: GetRomy LLC
- Brand spelling: "Rōmy" (with a macron over the o)

## Main pages

- [Home](${SITE_URL}/): Product overview
- [Product](https://intel.getromy.app): The Rōmy app
- [Blog](${SITE_URL}/blog): Field notes on major gifts, donor stewardship, retention and prospect research
- [Labs](${SITE_URL}/labs): PIF-Bench v2 — AI benchmarks for nonprofit development work
- [Status](${SITE_URL}/status): Live uptime and incidents
- [Security](${SITE_URL}/security): Security practices
- [Privacy](${SITE_URL}/privacy): Privacy policy
- [Full text for LLMs](${SITE_URL}/llms-full.txt): Every post in one plain-text file

## Research

${labs.map(line).join('\n')}

## Blog

${blog.map(line).join('\n')}

## Contact

- Twitter / X: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- Email: howard@getromy.app, solomon@getromy.app
`;

	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
}
