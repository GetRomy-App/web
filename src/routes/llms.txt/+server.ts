import { getAllPosts } from '$lib/content';
import { SITE } from '$lib/seo';

export const prerender = true;

/** llms.txt (https://llmstxt.org) — a concise, link-rich map of the site for AI assistants. */
export async function GET() {
	const posts = await getAllPosts();
	const blog = posts.filter((p) => !p.has_benchmarks);
	const labs = posts.filter((p) => p.has_benchmarks);

	const line = (
		prefix: string,
		p: { slug: string; title: string; excerpt: string; date: string }
	) =>
		`- [${p.title}](${SITE}${prefix}/${p.slug}) (${p.date}): ${p.excerpt.replace(/\s+/g, ' ').trim()}`;

	const body = `# Rōmy

> Rōmy is an AI donor intelligence and prospect research platform for small nonprofits. It helps small development teams find new major donors at a fraction of the cost of existing wealth-screening and prospect-research solutions.

Rōmy (made by GetRomy LLC) uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles with connection points, giving capacity, and outreach angles. It is built for small nonprofits, development directors, major gift officers, and prospect researchers who cannot justify enterprise contracts or per-seat licensing.

## Key facts

- Category: AI prospect research / donor intelligence software for nonprofits
- Audience: small nonprofits and their development (fundraising) teams
- Core capabilities: donor discovery, wealth indicator screening, giving history analysis, affinity signal detection, actionable donor profiles
- Pricing model: no enterprise contracts or per-seat licensing — priced for small teams
- App: https://intel.getromy.app
- Research: PIF-Bench v2, an open, rubric-graded benchmark of AI on nonprofit development work (see Labs below)

## Main pages

- [Home](${SITE}/): What Rōmy is and how it helps small nonprofits find major donors
- [Blog](${SITE}/blog): Field notes on major gift fundraising, donor cultivation and stewardship
- [Labs](${SITE}/labs): PIF-Bench — benchmarks of AI systems on nonprofit development work
- [Status](${SITE}/status): Live service status and uptime
- [Security](${SITE}/security): Security practices
- [Privacy policy](${SITE}/privacy): How Rōmy handles personal data
- [Prospect privacy notice](${SITE}/privacy/prospects): Notice for people who appear in prospect research

## Labs (research & benchmarks)

${labs.map((p) => line('/labs/blog', p)).join('\n')}

## Blog

${blog.map((p) => line('/blog', p)).join('\n')}

## Optional

- [Full text of every post](${SITE}/llms-full.txt)
- [RSS feed](${SITE}/rss.xml)
- [Sitemap](${SITE}/sitemap.xml)
- [Terms of service](${SITE}/terms)
- [Sub-processors](${SITE}/subprocessors)
- X / Twitter: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- Contact: via the contact form at ${SITE}/
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
