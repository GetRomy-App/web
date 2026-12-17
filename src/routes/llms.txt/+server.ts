import { getAllPosts } from '$lib/content';
import { SITE_URL, clip } from '$lib/seo';

export const prerender = true;

/** llms.txt (https://llmstxt.org) — a plain-text map of the site for AI answer engines. */
export async function GET() {
	const posts = await getAllPosts();
	const labs = posts.filter((p) => p.has_benchmarks);
	const blog = posts.filter((p) => !p.has_benchmarks);
	const line = (p: (typeof posts)[number], base: string) =>
		`- [${p.title}](${SITE_URL}${base}/${p.slug}): ${p.summary || p.description || clip(p.excerpt, 240)}`;

	const body = `# Rōmy

> Rōmy is a donor intelligence platform that helps small nonprofits find new major donors at a fraction of the cost of existing solutions. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals, then distills them into actionable donor profiles.

Rōmy is built by GetRomy LLC for small nonprofit development teams — executive directors, development directors, major gift officers, and prospect researchers who cannot justify enterprise wealth-screening contracts. The product runs in the browser at https://intel.getromy.app.

## What Rōmy does

- Donor discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the cost: no enterprise contracts or per-seat licensing — donor intelligence priced for small nonprofits
- Ready to act on: every prospect comes with connection points, giving capacity, and outreach angles
- Topics Rōmy covers: prospect research, wealth screening, major gift identification, donor capacity and inclination, donor stewardship, donor retention, planned giving signals

## Key pages

- [Home](${SITE_URL}/): product overview
- [Blog](${SITE_URL}/blog): field notes and research on nonprofit fundraising and major gifts
- [Labs](${SITE_URL}/labs): PIF-Bench, an open, rubric-graded benchmark of AI on nonprofit development work
- [Status](${SITE_URL}/status): live uptime
- [Security](${SITE_URL}/security), [Privacy](${SITE_URL}/privacy), [Prospect privacy notice](${SITE_URL}/privacy/prospects), [Terms](${SITE_URL}/terms)
- [Full text of every post](${SITE_URL}/llms-full.txt)

## Research (Labs)

${labs.map((p) => line(p, '/labs/blog')).join('\n')}

## Blog

${blog.map((p) => line(p, '/blog')).join('\n')}

## Links

- Website: ${SITE_URL}
- Product: https://intel.getromy.app
- RSS: ${SITE_URL}/blog/rss.xml
- X (Twitter): https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- Contact: use the contact form at ${SITE_URL}

## Company

GetRomy LLC
`;
	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
}
