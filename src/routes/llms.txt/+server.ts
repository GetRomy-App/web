import { getAllPosts } from '$lib/content';
import { SITE_URL, postSeo } from '$lib/seo';
import intro from '$lib/llms-intro.md?raw';

export const prerender = true;

/**
 * llms.txt (https://llmstxt.org) — a markdown map of the site for AI answer
 * engines. The hand-written intro lives in $lib/llms-intro.md; every post is
 * appended at build time with its summary so the index never goes stale.
 */
export async function GET() {
	const posts = await getAllPosts();
	const blog = posts.filter((p) => !p.has_benchmarks);
	const labs = posts.filter((p) => p.has_benchmarks);

	const line = (base: string) => (p: (typeof posts)[number]) =>
		`- [${p.title}](${SITE_URL}${base}/${p.slug}): ${postSeo(p).description}`;

	const body = `${intro.trimEnd()}

## Key pages

- [Rōmy home](${SITE_URL}/): AI donor intelligence and prospect research for small nonprofits
- [Rōmy Labs / PIF-Bench](${SITE_URL}/labs): Open, rubric-graded benchmark of AI on nonprofit development work
- [Blog](${SITE_URL}/blog): Field notes on major gifts, donor stewardship and prospect research
- [Status](${SITE_URL}/status): Live uptime and incident history
- [Security](${SITE_URL}/security): Security practices
- [Prospect privacy notice](${SITE_URL}/privacy/prospects): Notice for people researched with Rōmy

## Research (Rōmy Labs)

${labs.map(line('/labs/blog')).join('\n')}

## Blog: major gifts, donor stewardship and prospect research

${blog.map(line('/blog')).join('\n')}

## Optional

- [RSS feed](${SITE_URL}/blog/rss.xml): Every post, newest first
- [Sitemap](${SITE_URL}/sitemap.xml): All indexable URLs
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
