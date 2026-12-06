import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { getAllPosts, type PostMeta } from '$lib/content';
import { SITE_URL, APP_URL, plainText, metaDescription } from '$lib/seo';

export function postUrl(p: PostMeta): string {
	return p.has_benchmarks ? `${SITE_URL}/labs/blog/${p.slug}` : `${SITE_URL}/blog/${p.slug}`;
}

/** Tags whose posts are expository (answer-engine friendly) rather than narrative. */
const REFERENCE_TAGS = ['Research', 'Industry', 'Data Science', 'Engineering'];

export const LLMS_HEADER = `# Rōmy

> Rōmy is an AI prospect research and donor intelligence platform that helps small nonprofits find new major donors at a fraction of the cost of existing solutions (wealth screening tools such as DonorSearch, iWave and WealthEngine typically cost $15K–$50K/year).

Rōmy is a donor intelligence platform built for small nonprofit teams. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles.

Rōmy is built by GetRomy LLC.

## Who it is for

- Small and mid-sized nonprofits (typically under $2M annual budget) without a dedicated prospect research team
- Executive directors, development directors, major gift officers, and prospect researchers
- Teams that need wealth screening and donor research without enterprise contracts or per-seat licensing

## Features

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: Every prospect comes with connection points, giving capacity, and outreach angles

## Benchmark (PIF-Bench v2, October 2026)

Rōmy Labs publishes PIF-Bench, an open, rubric-graded benchmark of AI on nonprofit development work: 25 real development-office tasks, 331 pass/fail checks written before any system ran, graded blind. Live track (share of checks met on real prospects): Claude.ai 83%, Rōmy 74%, Gemini 67%, ChatGPT 60%. No product met every check. Rubrics and verdicts: https://github.com/getromy-app/pif-bench

## Key pages

- [Home](${SITE_URL}/): What Rōmy is and who it is for
- [Rōmy Labs — PIF-Bench v2](${SITE_URL}/labs): AI benchmark for nonprofit development work
- [Blog](${SITE_URL}/blog): Field notes and research on nonprofit fundraising, major gifts and prospect research
- [Status](${SITE_URL}/status): Live uptime and incident history
- [Security](${SITE_URL}/security): Security practices
- [Privacy policy](${SITE_URL}/privacy) · [Prospect privacy notice](${SITE_URL}/privacy/prospects) · [Sub-processors](${SITE_URL}/subprocessors) · [Terms](${SITE_URL}/terms)
- [RSS feed](${SITE_URL}/rss.xml)
- [Full text of reference articles](${SITE_URL}/llms-full.txt)

## Links

- Website: ${SITE_URL}
- Product: ${APP_URL}
- Twitter: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- Contact: howard@getromy.app, solomon@getromy.app

## Company

GetRomy LLC
`;

function listLine(p: PostMeta): string {
	return `- [${p.title}](${postUrl(p)}): ${metaDescription(p.excerpt, 200)}`;
}

export async function buildLlmsTxt(): Promise<string> {
	const posts = await getAllPosts();
	const reference = posts.filter((p) => REFERENCE_TAGS.includes(p.tag));
	const notes = posts.filter((p) => !REFERENCE_TAGS.includes(p.tag));

	return `${LLMS_HEADER}
## Research & guides

${reference.map(listLine).join('\n')}

## Optional

Field Notes — short narrative essays on donor stewardship and the daily work of fundraising:

${notes.map((p) => `- [${p.title}](${postUrl(p)})`).join('\n')}
`;
}

export async function buildLlmsFullTxt(): Promise<string> {
	const posts = await getAllPosts();
	const reference = posts.filter((p) => REFERENCE_TAGS.includes(p.tag));
	const notes = posts.filter((p) => !REFERENCE_TAGS.includes(p.tag));

	const bodies = await Promise.all(
		reference.map(async (p) => {
			const raw = await fs.readFile(
				path.join(process.cwd(), 'content', 'posts', p.slug, 'index.mdoc'),
				'utf-8'
			);
			const { content } = matter(raw);
			const body = content.replace(/^\s*#\s+.*\n/, '').trim();
			return `---\n\n# ${p.title}\n\nURL: ${postUrl(p)}\nPublished: ${p.date}\nTopic: ${p.tag}\n\n${body}\n`;
		})
	);

	return `${LLMS_HEADER}
# Reference articles (full text)

${bodies.join('\n')}
---

# Field Notes (summaries)

${notes.map((p) => `## ${p.title}\n\nURL: ${postUrl(p)}\nPublished: ${p.date}\n\n${plainText(p.excerpt)}\n`).join('\n')}`;
}
