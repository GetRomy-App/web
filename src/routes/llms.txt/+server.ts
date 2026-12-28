import { getAllPosts } from '$lib/content';
import { absoluteUrl } from '$lib/seo';

export const prerender = true;

/** Plain-text site guide for AI assistants (https://llmstxt.org), generated so new posts appear. */
export async function GET() {
	const posts = await getAllPosts();
	const line = (path: string, title: string, description: string) =>
		`- [${title}](${absoluteUrl(path)}): ${description}`;

	const labs = posts
		.filter((p) => p.has_benchmarks)
		.map((p) => line(`/labs/blog/${p.slug}`, p.title, p.seo_description));
	const blog = posts
		.filter((p) => !p.has_benchmarks)
		.map((p) => line(`/blog/${p.slug}`, p.title, p.seo_description));

	const body = `# Rōmy

> Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions.

Rōmy is a donor intelligence platform built for small nonprofit teams. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles.

## Features

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: Every prospect comes with connection points, giving capacity, and outreach angles

## Links

- Website: ${absoluteUrl('/')}
- Product: https://intel.getromy.app
- Twitter: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- Contact: howard@getromy.app, solomon@getromy.app

## Benchmarks

${line('/labs', 'Rōmy Labs', 'Open benchmarks of AI on nonprofit development work')}
${labs.join('\n')}

## Blog

${blog.join('\n')}

## Company

GetRomy LLC
`;

	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
