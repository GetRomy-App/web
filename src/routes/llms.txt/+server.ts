import { getAllPosts, type PostMeta } from '$lib/content';
import { absoluteUrl, postPath } from '$lib/seo';

export const prerender = true;

const link = (post: PostMeta) =>
	`- [${post.title}](${absoluteUrl(postPath(post))}): ${post.seo_description}`;

export async function GET() {
	const posts = await getAllPosts();
	const labs = posts.filter((p) => p.has_benchmarks);
	const fieldNotes = posts.filter((p) => !p.has_benchmarks && p.tag === 'Field Notes');
	const guides = posts.filter((p) => !p.has_benchmarks && p.tag !== 'Field Notes');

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
- [Labs](${absoluteUrl('/labs')}): Benchmarks of AI on nonprofit development work
- [Security](${absoluteUrl('/security')})
- [Legal and contact](${absoluteUrl('/legal')})
- [X](https://x.com/RomyFindsMoney)
- [GitHub](https://github.com/GetRomy-App)

## Research

${labs.map(link).join('\n')}

## Fundraising guides and analysis

${guides.map(link).join('\n')}

## Field notes on donors and stewardship

${fieldNotes.map(link).join('\n')}

## Company

GetRomy LLC
`;

	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
