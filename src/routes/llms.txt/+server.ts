import { getAllPosts, postPath } from '$lib/content';
import { absoluteUrl } from '$lib/seo';

export const prerender = true;

export async function GET() {
	const posts = await getAllPosts();
	const line = (p: (typeof posts)[number]) =>
		`- [${p.title}](${absoluteUrl(postPath(p))}): ${p.seo_description || p.excerpt}`;

	const body = `# Rōmy

> Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions.

Rōmy is a donor intelligence platform built for small nonprofit teams. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles.

## Features

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: Every prospect comes with connection points, giving capacity, and outreach angles

## Links

- [Website](${absoluteUrl('/')})
- [Product](https://intel.getromy.app)
- [Blog](${absoluteUrl('/blog')})
- [Labs and benchmarks](${absoluteUrl('/labs')})
- [Status](${absoluteUrl('/status')})
- [Security overview](${absoluteUrl('/security')})
- [Privacy policy](${absoluteUrl('/privacy')})
- [Twitter](https://x.com/RomyFindsMoney)
- [GitHub](https://github.com/GetRomy-App)
- Contact: howard@getromy.app, solomon@getromy.app

## Research and benchmarks

${posts
	.filter((p) => p.has_benchmarks)
	.map(line)
	.join('\n')}

## Articles on fundraising, prospect research and donor relationships

${posts
	.filter((p) => !p.has_benchmarks)
	.map(line)
	.join('\n')}

## Company

GetRomy LLC
`;

	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
