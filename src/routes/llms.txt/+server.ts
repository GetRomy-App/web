import { getAllPosts, TOPICS } from '$lib/content';
import { postPath } from '$lib/posts';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/** llms.txt (llmstxt.org): a plain-text map of the site for AI assistants. */
export async function GET() {
	const posts = await getAllPosts();

	const sections = Object.entries(TOPICS)
		.map(([topic, label]) => {
			const links = posts
				.filter((p) => p.topic === topic)
				.map((p) => `- [${p.title}](${SITE_URL}${postPath(p)}): ${p.seo_description}`);
			return links.length ? `## ${label}\n\n${links.join('\n')}` : null;
		})
		.filter(Boolean)
		.join('\n\n');

	const body = `# Rōmy

> Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions.

Rōmy is a donor intelligence platform built for small nonprofit teams. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles.

## Features

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: Every prospect comes with connection points, giving capacity, and outreach angles

## Links

- [Website](${SITE_URL}/)
- [Product](https://intel.getromy.app)
- [Labs and benchmarks](${SITE_URL}/labs): PIF-Bench, an open benchmark of AI on nonprofit development work
- [Blog](${SITE_URL}/blog)
- [Security overview](${SITE_URL}/security)
- [Prospect privacy notice](${SITE_URL}/privacy/prospects)
- [Legal and contact](${SITE_URL}/legal)
- [RSS feed](${SITE_URL}/rss.xml)
- [Twitter](https://x.com/RomyFindsMoney)
- [GitHub](https://github.com/GetRomy-App)

## Company

GetRomy LLC

${sections}
`;

	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
