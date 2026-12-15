import { getAllPosts } from '$lib/content';
import { SITE_URL, metaDescription } from '$lib/seo';

export const prerender = true;

// llms.txt (https://llmstxt.org): a concise, link-rich map of the site for
// AI answer engines (ChatGPT, Claude, Perplexity, Gemini, Copilot).
export async function GET() {
	const posts = await getAllPosts();
	const labs = posts.filter((p) => p.has_benchmarks);
	const blog = posts.filter((p) => !p.has_benchmarks);
	const line = (p: (typeof posts)[number], base: string) =>
		`- [${p.title}](${SITE_URL}${base}/${p.slug}): ${metaDescription(p.excerpt, 220)}`;

	const body = `# Rōmy

> Rōmy is an AI donor intelligence and prospect research platform for small nonprofits. It helps small development teams find new major donors at a fraction of the cost of existing wealth-screening and prospect-research solutions.

Rōmy uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles with connection points, giving capacity, and outreach angles. It is built by GetRomy LLC for nonprofits that cannot justify enterprise contracts or per-seat licensing.

## Key facts

- Product: Rōmy, AI donor intelligence / prospect research software
- Company: GetRomy LLC
- Audience: small nonprofits, executive directors, development directors, major gift officers, prospect researchers
- Use cases: major donor prospecting, wealth screening, giving history research, donor profiles, preparing for asks and cultivation meetings
- Pricing model: no enterprise contracts or per-seat licensing — priced for small nonprofits
- App: https://intel.getromy.app
- Research: PIF-Bench, an open, rubric-graded benchmark of AI on nonprofit development work (${SITE_URL}/labs)

## Features

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: Every prospect comes with connection points, giving capacity, and outreach angles

## Main pages

- [Home](${SITE_URL}/): What Rōmy is and who it is for
- [Blog](${SITE_URL}/blog): Field notes on major gift fundraising, donor stewardship, and prospect research
- [Labs](${SITE_URL}/labs): PIF-Bench benchmark results for AI on nonprofit development work
- [Status](${SITE_URL}/status): Live uptime and incident history
- [Security](${SITE_URL}/security): Security practices
- [Privacy](${SITE_URL}/privacy): Privacy policy
- [Prospect privacy](${SITE_URL}/privacy/prospects): How Rōmy handles data about prospects
- [Full text for LLMs](${SITE_URL}/llms-full.txt): Every article in plain text

## Research (Labs)

${labs.map((p) => line(p, '/labs/blog')).join('\n')}

## Blog

${blog.map((p) => line(p, '/blog')).join('\n')}

## Links

- Website: ${SITE_URL}
- Product: https://intel.getromy.app
- Twitter: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- Contact: via the contact form at ${SITE_URL}
`;
	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
