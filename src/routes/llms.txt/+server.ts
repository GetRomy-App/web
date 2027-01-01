import { getAllPosts, type PostMeta } from '$lib/content';
import { SITE } from '$lib/seo';

export const prerender = true;

/** llms.txt (https://llmstxt.org): a plain-text map of the site for AI assistants. */
export async function GET() {
	const posts = await getAllPosts();
	const line = (base: string) => (p: PostMeta) =>
		`- [${p.title}](${SITE}${base}/${p.slug}): ${p.seo_description}`;

	const labs = posts.filter((p) => p.has_benchmarks);
	const blog = posts.filter((p) => !p.has_benchmarks);
	const product = blog.filter((p) => p.tag === 'Engineering' || p.tag === 'Data Science');
	const essays = blog.filter((p) => !product.includes(p));

	const body = `# Rōmy

> Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions.

Rōmy is a donor intelligence platform built for small nonprofit teams. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles.

## Features

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: Every prospect comes with connection points, giving capacity, and outreach angles

## Links

- [Website](${SITE}/): Product overview
- [Product](https://intel.getromy.app): The Rōmy app
- [Labs](${SITE}/labs): Benchmarks and research
- [Blog](${SITE}/blog): Essays on fundraising and donor research
- [Security](${SITE}/security): How Rōmy protects customer data
- [Status](${SITE}/status): Live uptime
- [X](https://x.com/RomyFindsMoney)
- [GitHub](https://github.com/GetRomy-App)
- Contact: howard@getromy.app, solomon@getromy.app

## Research and benchmarks

${labs.map(line('/labs/blog')).join('\n')}

## How Rōmy works

${product.map(line('/blog')).join('\n')}

## Fundraising essays

${essays.map(line('/blog')).join('\n')}

## Company

GetRomy LLC
`;

	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
