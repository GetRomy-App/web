import { getAllPosts } from '$lib/content';
import { SITE_URL, APP_URL, CORE_KEYWORDS } from '$lib/seo';

export const prerender = true;

/**
 * llms.txt (https://llmstxt.org): a plain-Markdown map of the site for AI answer engines.
 * Generated at build time so every post is always listed.
 */
export async function GET() {
	const posts = await getAllPosts();
	const blog = posts.filter((p) => !p.has_benchmarks);
	const labs = posts.filter((p) => p.has_benchmarks);

	const line = (p: (typeof posts)[number], base: string) =>
		`- [${p.title}](${SITE_URL}${base}${p.slug}): ${(p.seo_description || p.excerpt).replace(/\s+/g, ' ').trim()}`;

	const body = `# Rōmy

> Rōmy (getromy.app) is an AI donor intelligence and prospect research platform for small nonprofits. It helps development teams find new major donors at a fraction of the cost of enterprise wealth screening, by surfacing wealth indicators, giving history, and affinity signals and distilling them into actionable donor profiles.

Rōmy is made by GetRomy LLC. The product app lives at ${APP_URL}. Rōmy is sometimes written "Romy" (without the macron); both refer to the same product.

Key facts:
- Category: donor prospect research, wealth screening, and donor intelligence software for nonprofits
- Built for: small nonprofits, development directors, major gift officers, prospect researchers
- What it does: AI-powered prospect research with wealth indicators, giving history, affinity signals, connection points, giving capacity, and outreach angles
- Pricing approach: no enterprise contracts or per-seat licensing; donor intelligence priced for small teams
- Independent benchmark: PIF-Bench v2 (${SITE_URL}/labs) grades AI systems on 25 real development-office tasks with 331 pass/fail checks, graded blind

Topics we write about: ${CORE_KEYWORDS.join(', ')}, donor stewardship, planned giving, donor retention, monthly giving, board fundraising.

## Product

- [Rōmy home](${SITE_URL}/): AI donor intelligence for small nonprofits
- [Rōmy app](${APP_URL}): sign in to run prospect research
- [Status](${SITE_URL}/status): live uptime and incident history

## Research (Rōmy Labs)

- [Rōmy Labs](${SITE_URL}/labs): open, rubric-graded AI benchmarks for nonprofit development work
${labs.map((p) => line(p, '/labs/blog/')).join('\n')}

## Blog

- [Rōmy Blog](${SITE_URL}/blog): essays and field notes on major gifts, stewardship, and prospect research
${blog.map((p) => line(p, '/blog/')).join('\n')}

## Optional

- [Full text of every post](${SITE_URL}/llms-full.txt)
- [Sitemap](${SITE_URL}/sitemap.xml)
- [RSS feed](${SITE_URL}/blog/rss.xml)
- [Legal](${SITE_URL}/legal)
- [Security](${SITE_URL}/security)
- Twitter / X: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- Contact: use the contact form at ${SITE_URL}
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
