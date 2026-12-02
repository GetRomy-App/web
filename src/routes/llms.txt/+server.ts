import { getAllPosts } from '$lib/content';
import { SITE_URL, metaDescription } from '$lib/seo';

export const prerender = true;

/** llms.txt (https://llmstxt.org): a concise, LLM-readable map of the site for answer engines. */
export async function GET() {
	const posts = await getAllPosts();
	const blog = posts.filter((p) => !p.has_benchmarks);
	const labs = posts.filter((p) => p.has_benchmarks);
	const line = (path: string, title: string, desc: string) =>
		`- [${title}](${SITE_URL}${path}): ${metaDescription(desc, 200)}`;

	const body = `# Rōmy

> Rōmy is an AI donor intelligence and prospect research platform that helps small nonprofits find new major donors at a fraction of the cost of existing solutions.

Rōmy is built by GetRomy LLC for small nonprofit teams: development directors, executive directors, major gift officers and prospect researchers. It uses AI-powered prospect research to surface wealth indicators, giving histories and affinity signals, then distills them into actionable donor profiles with connection points, giving capacity and outreach angles. There are no enterprise contracts or per-seat licenses.

## Key facts

- Product: Rōmy, AI donor intelligence, prospect research and wealth screening for small nonprofits
- App: https://intel.getromy.app
- Company: GetRomy LLC
- Who it's for: small nonprofits that can't justify enterprise wealth-screening contracts
- What it does: donor discovery, wealth indicator screening, giving history analysis, affinity signal detection, actionable donor profiles
- Pricing model: no enterprise contracts or per-seat licensing, priced for small teams
- Research: PIF-Bench v2, an open, rubric-graded benchmark of AI on nonprofit development work (${SITE_URL}/labs)

## Product

- [Rōmy home](${SITE_URL}/): Donor intelligence for small nonprofits: overview and features
- [Rōmy Labs](${SITE_URL}/labs): Open benchmarks of AI systems on nonprofit development work
- [Status](${SITE_URL}/status): Live uptime and incident history

## Research

${labs.map((p) => line(`/labs/blog/${p.slug}`, p.title, p.seo_description ?? p.excerpt)).join('\n')}

## Blog: major gifts, donor stewardship and prospect research

${blog.map((p) => line(`/blog/${p.slug}`, p.title, p.seo_description ?? p.excerpt)).join('\n')}

## Optional

- [Full text of every post](${SITE_URL}/llms-full.txt): All blog and research posts as plain Markdown
- [RSS feed](${SITE_URL}/blog/rss.xml)
- [Legal](${SITE_URL}/legal): Privacy policy, terms, DPA, sub-processors, security
- Contact: use the "Learn More" form at ${SITE_URL}
- X / Twitter: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
`;
	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
