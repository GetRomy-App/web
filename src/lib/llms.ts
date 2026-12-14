import { getAllPosts, getPost } from '$lib/content';
import { SITE_URL } from '$lib/seo';

const INTRO = `# Rōmy

> Rōmy is an AI prospect research and donor intelligence platform that helps small nonprofits find new major donors at a fraction of the cost of existing solutions.

Rōmy is built for small nonprofit development teams. It uses AI-powered prospect research to surface wealth indicators, philanthropic giving histories, and affinity signals, then distills them into actionable donor profiles with connection points, giving capacity, and outreach angles.

Key facts:
- Category: nonprofit prospect research / donor intelligence software (an alternative to traditional wealth screening)
- Audience: small nonprofits, development directors, major gift officers, prospect researchers
- Pricing model: no enterprise contracts or per-seat licensing
- Product: https://intel.getromy.app
- Company: GetRomy LLC
- Open benchmark: PIF-Bench v2 (${SITE_URL}/labs) grades AI systems on 25 development-office tasks with 331 pass/fail checks

## Features

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: no enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: every prospect comes with connection points, giving capacity, and outreach angles

## Links

- [Website](${SITE_URL})
- [Product](https://intel.getromy.app)
- [Blog](${SITE_URL}/blog): field notes on major gifts, donor retention, stewardship and prospect research
- [Labs / PIF-Bench](${SITE_URL}/labs): open AI benchmark for nonprofit development work
- [Status](${SITE_URL}/status)
- [Sitemap](${SITE_URL}/sitemap.xml)
- [RSS](${SITE_URL}/blog/rss.xml)
- Twitter: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
`;

function postUrl(p: { slug: string; has_benchmarks: boolean }) {
	return `${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
}

export async function buildLlmsTxt(): Promise<string> {
	const posts = await getAllPosts();
	const lines = posts.map((p) => {
		const summary = p.seo_description || p.excerpt;
		const topics = p.keywords.length ? ` Topics: ${p.keywords.slice(0, 4).join(', ')}.` : '';
		return `- [${p.title}](${postUrl(p)}): ${summary}${topics}`;
	});
	return `${INTRO}\n## Articles\n\n${lines.join('\n')}\n\n## Optional\n\n- [Full text of all articles](${SITE_URL}/llms-full.txt)\n`;
}

function htmlToText(html: string): string {
	return html
		.replace(/<h([1-6])[^>]*>/g, (_, n) => `\n${'#'.repeat(Number(n) + 1)} `)
		.replace(/<\/h[1-6]>/g, '\n')
		.replace(/<li[^>]*>/g, '- ')
		.replace(/<\/(p|li|blockquote|tr)>/g, '\n')
		.replace(/<br\s*\/?>/g, '\n')
		.replace(/<[^>]+>/g, '')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

export async function buildLlmsFullTxt(): Promise<string> {
	const metas = await getAllPosts();
	const parts: string[] = [INTRO];
	for (const meta of metas) {
		const post = await getPost(meta.slug);
		if (!post) continue;
		parts.push(
			[
				`\n---\n\n## ${post.title}`,
				`URL: ${postUrl(post)}`,
				`Published: ${post.date}`,
				post.keywords.length ? `Topics: ${post.keywords.join(', ')}` : '',
				'',
				htmlToText(post.content)
			]
				.filter((l, i) => l !== '' || i === 4)
				.join('\n')
		);
	}
	return parts.join('\n');
}
