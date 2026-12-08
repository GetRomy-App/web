import fs from 'fs/promises';
import path from 'path';
import { getAllPosts } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/**
 * llms.txt (https://llmstxt.org) — a Markdown map of the site for AI answer engines
 * (ChatGPT search, Perplexity, Claude, Gemini, Copilot).
 *
 * The hand-written intro lives in content/llms/llms-base.md; every page and post is
 * appended at build time so the index never goes stale.
 */
export async function GET() {
	const base = (
		await fs.readFile(path.join(process.cwd(), 'content', 'llms', 'llms-base.md'), 'utf-8')
	).trimEnd();

	const posts = await getAllPosts();
	const blog = posts.filter((p) => !p.has_benchmarks);
	const labs = posts.filter((p) => p.has_benchmarks);

	const line = (route: string, p: { title: string; excerpt: string }) =>
		`- [${p.title}](${SITE_URL}${route}): ${p.excerpt.replace(/\s+/g, ' ').trim()}`;

	const body = `${base}

## Key facts

- What it is: AI donor intelligence and prospect research software for small nonprofits — an affordable alternative to enterprise wealth screening.
- Who it's for: small nonprofits, executive directors, development directors, major gift officers, and prospect researchers.
- What it does: donor prospect research, wealth indicator screening, giving history analysis, affinity signal detection, and actionable donor profiles with connection points, giving capacity, and outreach angles.
- Pricing model: no enterprise contracts or per-seat licensing — priced for small teams.

## Main pages

- [Home](${SITE_URL}/): What Rōmy is and who it's for
- [Labs — PIF-Bench v2](${SITE_URL}/labs): Open, rubric-graded benchmark of AI systems on nonprofit development work
- [Blog](${SITE_URL}/blog): Field notes on major gift fundraising, donor stewardship, and prospect research
- [Status](${SITE_URL}/status): Live uptime for the Rōmy app and website
- [Security](${SITE_URL}/security): How Rōmy protects data
- [Privacy](${SITE_URL}/privacy): Privacy policy

## Research (Labs)

${labs.map((p) => line(`/labs/blog/${p.slug}`, p)).join('\n')}

## Blog

${blog.map((p) => line(`/blog/${p.slug}`, p)).join('\n')}

## Optional

- [Full text of every post](${SITE_URL}/llms-full.txt): All Rōmy blog and Labs posts in one Markdown file
- [RSS feed](${SITE_URL}/rss.xml)
- [Sitemap](${SITE_URL}/sitemap.xml)
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
