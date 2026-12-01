import { getAllPosts } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/**
 * llms.txt (https://llmstxt.org) — a plain-text map of the site for AI answer
 * engines. Generated at build time so every post is listed automatically.
 */
export async function GET() {
	const posts = await getAllPosts();
	const blog = posts.filter((p) => !p.has_benchmarks);
	const labs = posts.filter((p) => p.has_benchmarks);

	const line = (path: string, title: string, desc: string) =>
		`- [${title}](${SITE_URL}${path})${desc ? `: ${desc.replace(/\s+/g, ' ').trim()}` : ''}`;

	const body = `# Rōmy

> Rōmy is an AI donor intelligence and prospect research platform for small nonprofits. It helps development teams find new major donors at a fraction of the cost of enterprise wealth-screening tools.

Rōmy is built by GetRomy LLC for small nonprofit teams. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles with connection points, giving capacity, and outreach angles.

## Product

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: Every prospect comes with connection points, giving capacity, and outreach angles
- Who it's for: small and mid-sized nonprofits, executive directors, development directors, major gift officers, and prospect researchers

## Key pages

- [Home](${SITE_URL}/): What Rōmy is and who it's for
- [Blog](${SITE_URL}/blog): Field notes and research on major gifts, donor stewardship, planned giving and prospect research
- [Labs / PIF-Bench](${SITE_URL}/labs): Open, rubric-graded benchmark of AI systems on nonprofit development work
- [Status](${SITE_URL}/status): Live uptime and incident history
- [Security](${SITE_URL}/security): Security practices
- [Privacy](${SITE_URL}/privacy): Privacy policy
- [Product app](https://intel.getromy.app): The Rōmy app

## Labs

${labs.map((p) => line(`/labs/blog/${p.slug}`, p.title, p.seo_description || p.excerpt)).join('\n')}

## Blog

${blog.map((p) => line(`/blog/${p.slug}`, p.title, p.seo_description)).join('\n')}

## Links

- Website: ${SITE_URL}
- Twitter: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- RSS: ${SITE_URL}/blog/rss.xml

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
