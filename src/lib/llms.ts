import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import type { PostMeta } from '$lib/content';
import { SITE_URL, APP_URL, clampDescription } from '$lib/seo';

/**
 * llms.txt (https://llmstxt.org) — a plain-text map of the site for AI
 * assistants and answer engines. llms-full.txt also inlines every post body.
 */

const HEADER = `# Rōmy

> Rōmy is AI prospect research and donor intelligence software for small nonprofits. It helps small development teams find new major donors at a fraction of the cost of enterprise wealth screening tools.

Rōmy (by GetRomy LLC) is a donor intelligence platform built for small nonprofit teams. It uses AI-powered prospect research to surface wealth indicators, philanthropic giving history, and affinity signals — then distills them into actionable donor profiles with connection points, giving capacity, and outreach angles.

## Key facts

- What it is: AI donor prospect research / wealth screening / donor intelligence for nonprofits
- Who it is for: small nonprofits, development directors, major gift officers, and prospect researchers who cannot justify enterprise contracts
- Pricing model: no enterprise contracts or per-seat licensing; research starts at about $0.10 per prospect (see "How We Built a Donor Intelligence Engine Starting at $0.10 per Prospect")
- What a profile contains: wealth indicators, giving history, affinity signals, connection points, giving capacity, and outreach angles
- Independent benchmark: Rōmy Labs publishes PIF-Bench, an open, rubric-graded benchmark of AI systems on real nonprofit development tasks
- App: ${APP_URL}
- Website: ${SITE_URL}

## Features

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: Every prospect comes with connection points, giving capacity, and outreach angles

## Main pages

- [Home](${SITE_URL}/): Rōmy — AI donor prospect research for small nonprofits
- [Blog](${SITE_URL}/blog): Field notes on major gift fundraising, prospect research, donor stewardship and planned giving
- [Labs](${SITE_URL}/labs): PIF-Bench — benchmarks of AI on nonprofit development work
- [Status](${SITE_URL}/status): Live uptime for the Rōmy app
- [Security](${SITE_URL}/security): Security practices
- [Privacy](${SITE_URL}/privacy): Privacy policy
- [Prospect privacy](${SITE_URL}/privacy/prospects): How Rōmy handles data about researched prospects
`;

const FOOTER = `
## Links

- Website: ${SITE_URL}
- Product: ${APP_URL}
- RSS: ${SITE_URL}/blog/rss.xml
- Sitemap: ${SITE_URL}/sitemap.xml
- Twitter: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- Contact: howard@getromy.app, solomon@getromy.app

## Company

GetRomy LLC
`;

function postUrl(p: PostMeta): string {
	return `${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
}

function line(p: PostMeta): string {
	const desc = clampDescription(p.seo_description || p.excerpt, 240);
	return `- [${p.title}](${postUrl(p)}): ${desc}`;
}

async function rawBody(slug: string): Promise<string> {
	try {
		const raw = await fs.readFile(
			path.join(process.cwd(), 'content', 'posts', slug, 'index.mdoc'),
			'utf-8'
		);
		return matter(raw)
			.content.replace(/\{%[^%]*%\}/g, '')
			.trim();
	} catch {
		return '';
	}
}

export async function buildLlmsTxt(posts: PostMeta[], full: boolean): Promise<string> {
	const research = posts.filter((p) => p.has_benchmarks || p.tag !== 'Field Notes');
	const field = posts.filter((p) => !p.has_benchmarks && p.tag === 'Field Notes');

	let out = HEADER;
	out += `\n## Research, product and industry articles\n\n${research.map(line).join('\n')}\n`;
	out += `\n## Field notes on fundraising practice\n\n${field.map(line).join('\n')}\n`;
	out += FOOTER;

	if (full) {
		out += '\n---\n\n# Full articles\n';
		for (const p of posts) {
			const body = await rawBody(p.slug);
			out += `\n\n---\n\nURL: ${postUrl(p)}\nPublished: ${p.date}\nTopic: ${p.tag}${
				p.keywords.length ? `\nKeywords: ${p.keywords.join(', ')}` : ''
			}\n\n${body.startsWith('# ') ? body : `# ${p.title}\n\n${body}`}\n`;
		}
	}

	return out;
}
