import { getAllPosts, type PostMeta } from '$lib/content';
import { SITE_URL, metaDescription } from '$lib/seo';

/** Shared header for /llms.txt and /llms-full.txt (https://llmstxt.org). */
export const LLMS_HEADER = `# Rōmy

> Rōmy is AI donor intelligence software that helps small nonprofits find new major donors at a fraction of the cost of existing solutions. It is built by GetRomy LLC.

Rōmy is a donor intelligence and prospect research platform built for small nonprofit teams — organizations without a dedicated prospect research department or an enterprise wealth-screening contract. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals, then distills them into actionable donor profiles with connection points, estimated giving capacity, and outreach angles.

## Key facts

- Product name: Rōmy (written with a macron over the "o")
- Category: Nonprofit prospect research / donor intelligence / wealth screening software
- Who it's for: small nonprofits, executive directors, development directors, major gift officers, and prospect researchers
- What it does: AI donor discovery, wealth indicator screening, giving history analysis, affinity signal detection, and ready-to-act donor profiles
- Pricing model: no enterprise contracts or per-seat licensing — priced for small teams
- Company: GetRomy LLC
- App: https://intel.getromy.app
- Website: https://getromy.app

## Features

- [Donor Discovery](${SITE_URL}/): AI-powered prospect research with wealth indicators, giving history, and affinity signals
- [Fraction of the Cost](${SITE_URL}/): No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- [Ready to Act On](${SITE_URL}/): Every prospect comes with connection points, giving capacity, and outreach angles

## Research

- [PIF-Bench v2](${SITE_URL}/labs): An open, rubric-graded benchmark of AI systems on 25 real nonprofit development-office tasks with 331 pass/fail checks, graded blind. Live track: Claude.ai 83%, Rōmy 74%, Gemini 67%, ChatGPT 60% of checks met.

## Pages

- [Home](${SITE_URL}/): Product overview
- [Blog](${SITE_URL}/blog): Field notes and essays on major gift fundraising, donor stewardship, and prospect research
- [Labs](${SITE_URL}/labs): Benchmarks and research
- [Status](${SITE_URL}/status): Live uptime and incident history
- [Security](${SITE_URL}/security): Security practices
- [Privacy](${SITE_URL}/privacy): Privacy policy
- [RSS feed](${SITE_URL}/blog/rss.xml)
- [Sitemap](${SITE_URL}/sitemap.xml)

## Contact

- Contact form: ${SITE_URL}/ ("Learn More")
- X / Twitter: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
`;

export function postUrl(p: PostMeta): string {
	return `${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
}

export async function postsByTag(): Promise<Map<string, PostMeta[]>> {
	const groups = new Map<string, PostMeta[]>();
	for (const p of await getAllPosts()) {
		const key = p.tag || 'Other';
		if (!groups.has(key)) groups.set(key, []);
		groups.get(key)!.push(p);
	}
	return groups;
}

export function postLine(p: PostMeta): string {
	return `- [${p.title}](${postUrl(p)}): ${metaDescription(p.excerpt, 200)}`;
}

export function textResponse(body: string): Response {
	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
