import { getAllPosts } from '$lib/content';
import { SITE_URL, metaDescription } from '$lib/seo';

export const prerender = true;

/**
 * llms.txt (https://llmstxt.org) — a plain-text map of the site for AI answer
 * engines. Generated from content so every new post is listed automatically.
 */
export async function GET() {
	const posts = await getAllPosts();
	const line = (p: (typeof posts)[number]) => {
		const path = p.has_benchmarks ? `/labs/blog/${p.slug}` : `/blog/${p.slug}`;
		return `- [${p.title}](${SITE_URL}${path}): ${p.seo_description || metaDescription(p.excerpt)}`;
	};
	const research = posts.filter((p) => p.has_benchmarks);
	const blog = posts.filter((p) => !p.has_benchmarks);

	const body = `# Rōmy

> Rōmy is an AI prospect research and donor intelligence platform for small nonprofits. It helps development teams find new major donors at a fraction of the cost of enterprise wealth screening.

Rōmy is built by GetRomy LLC for small nonprofit teams. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles with connection points, giving capacity, and outreach angles. There are no enterprise contracts or per-seat licenses.

Relevant topics: affordable prospect research software, wealth screening for small nonprofits, AI donor research, major donor prospecting, donor intelligence without an enterprise contract.

## Product

- [Rōmy home](${SITE_URL}/): What Rōmy does and who it is for
- [Rōmy app](https://intel.getromy.app): Sign in to the donor intelligence app
- [Status](${SITE_URL}/status): Live uptime and incident history

## Features

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: Every prospect comes with connection points, giving capacity, and outreach angles

## Research

- [Rōmy Labs](${SITE_URL}/labs): PIF-Bench, an open, rubric-graded benchmark of AI systems on nonprofit development work
${research.map(line).join('\n')}

## Blog

- [Rōmy Blog](${SITE_URL}/blog): Field notes on major gift fundraising, donor stewardship and prospect research
${blog.map(line).join('\n')}

## Optional

- [Full text of every post](${SITE_URL}/llms-full.txt)
- [Legal](${SITE_URL}/legal): Privacy policy, terms, DPA, sub-processors
- [Security](${SITE_URL}/security)
- Twitter / X: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
`;
	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
}
