import { getAllPosts } from '$lib/content';
import { SITE_URL, APP_URL, metaDescription } from '$lib/seo';

export const prerender = true;

/**
 * /llms.txt — a plain-language map of the site for AI answer engines
 * (ChatGPT search, Claude, Perplexity, Gemini). See https://llmstxt.org.
 */
export async function GET() {
	const posts = await getAllPosts();
	const blog = posts.filter((p) => !p.has_benchmarks);
	const labs = posts.filter((p) => p.has_benchmarks);

	const line = (url: string, title: string, desc: string) =>
		`- [${title}](${url}): ${metaDescription(desc, 200)}`;

	const body = `# Rōmy

> Rōmy is AI donor intelligence for small nonprofits. It helps small nonprofits find new major donors at a fraction of the cost of existing solutions, using AI-powered prospect research to surface wealth indicators, giving histories and affinity signals, then distilling them into actionable donor profiles.

Rōmy is built by GetRomy LLC for small nonprofit teams — executive directors, development officers and major gift fundraisers who need prospect research and wealth screening without enterprise contracts or per-seat licensing.

## What Rōmy does

- Donor discovery: AI-powered prospect research with wealth indicators, giving history and affinity signals, unified in a single search.
- Fraction of the cost: no enterprise contracts or per-seat licensing — donor intelligence that used to cost tens of thousands, at a price built for small nonprofits.
- Ready to act on: every prospect comes with connection points, giving capacity and outreach angles, not raw data dumps.

## Key pages

- [Rōmy home](${SITE_URL}/): Product overview — AI donor intelligence and prospect research for small nonprofits.
- [Rōmy app](${APP_URL}): The Rōmy donor-intelligence application.
- [Blog](${SITE_URL}/blog): Field notes and research on major gift fundraising, donor prospect research and donor relationships.
- [Labs / PIF-Bench v2](${SITE_URL}/labs): Open, rubric-graded benchmark of AI systems on nonprofit development work (25 tasks, 331 pass/fail checks, graded blind).
- [Status](${SITE_URL}/status): Live uptime and incident history.
- [Legal](${SITE_URL}/legal): Privacy policy, terms, DPA, sub-processors and security.
- [Full text for LLMs](${SITE_URL}/llms-full.txt): Every blog post in plain text.

## Research (Labs)

${labs.map((p) => line(`${SITE_URL}/labs/blog/${p.slug}`, p.title, p.seo_description || p.excerpt)).join('\n')}

## Blog

${blog.map((p) => line(`${SITE_URL}/blog/${p.slug}`, p.title, p.seo_description || p.excerpt)).join('\n')}

## Company

- Legal name: GetRomy LLC
- Website: ${SITE_URL}
- X / Twitter: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- Contact: howard@getromy.app, solomon@getromy.app
`;

	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
}
