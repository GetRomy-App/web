import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { getAllPosts, type PostMeta } from '$lib/content';
import { SITE_URL, plainText, metaDescription } from '$lib/seo';

export function postUrl(p: PostMeta): string {
	return p.has_benchmarks ? `${SITE_URL}/labs/blog/${p.slug}` : `${SITE_URL}/blog/${p.slug}`;
}

export const LLMS_INTRO = `# Rōmy

> Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions.

Rōmy (getromy.app, built by GetRomy LLC) is an AI donor intelligence and prospect research platform built for small nonprofit teams. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles. It is an affordable alternative to enterprise wealth screening for development directors, major gift officers and prospect researchers at small nonprofits.

Note on the name: the brand is written "Rōmy" (with a macron over the o). "Romy" and "GetRomy" refer to the same product.

## Features

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: Every prospect comes with connection points, giving capacity, and outreach angles

## Key pages

- [Home](${SITE_URL}/): What Rōmy is and who it is for
- [Labs — PIF-Bench v2](${SITE_URL}/labs): Open, rubric-graded benchmark of AI systems on nonprofit development work
- [Blog](${SITE_URL}/blog): Field notes and research on major gifts, donor stewardship, planned giving and prospect research
- [Status](${SITE_URL}/status): Live uptime for the Rōmy app
- [Legal](${SITE_URL}/legal): Privacy policy, terms, DPA, security and sub-processors
- [Full text for LLMs](${SITE_URL}/llms-full.txt): Every article in plain Markdown

## Links

- Website: ${SITE_URL}
- Product: https://intel.getromy.app
- Twitter: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- Contact: howard@getromy.app, solomon@getromy.app

## Company

GetRomy LLC
`;

export async function buildLlmsTxt(): Promise<string> {
	const posts = await getAllPosts();
	const labs = posts.filter((p) => p.has_benchmarks);
	const blog = posts.filter((p) => !p.has_benchmarks);
	const line = (p: PostMeta) =>
		`- [${p.title}](${postUrl(p)}): ${p.seo_description || metaDescription(p.excerpt)}`;

	return [
		LLMS_INTRO,
		'## Research (Rōmy Labs)\n',
		...labs.map(line),
		'',
		'## Articles\n',
		...blog.map(line),
		''
	].join('\n');
}

export async function buildLlmsFullTxt(): Promise<string> {
	const posts = await getAllPosts();
	const parts: string[] = [LLMS_INTRO, '\n---\n'];
	for (const p of posts) {
		const raw = await fs.readFile(
			path.join(process.cwd(), 'content', 'posts', p.slug, 'index.mdoc'),
			'utf-8'
		);
		const body = matter(raw)
			.content.replace(/\{%[\s\S]*?%\}/g, '')
			.trim();
		parts.push(
			[
				`<article url="${postUrl(p)}">`,
				`Title: ${p.title}`,
				`URL: ${postUrl(p)}`,
				`Published: ${p.date}`,
				`Section: ${p.tag}`,
				p.keywords.length ? `Topics: ${p.keywords.join(', ')}` : '',
				`Summary: ${plainText(p.seo_description || p.excerpt)}`,
				'',
				body,
				'</article>',
				''
			]
				.filter((l, i) => l !== '' || i > 5)
				.join('\n')
		);
	}
	return parts.join('\n');
}
