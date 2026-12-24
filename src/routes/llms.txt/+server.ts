import { getAllPosts, type PostMeta } from '$lib/content';
import { absoluteUrl, postPath } from '$lib/seo';

export const prerender = true;

const INTRO = `# Rōmy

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
- [Security overview](${absoluteUrl('/security')})
- [Twitter](https://x.com/RomyFindsMoney)
- [GitHub](https://github.com/GetRomy-App)
- Contact: howard@getromy.app, solomon@getromy.app

## Company

GetRomy LLC
`;

const SECTIONS: [heading: string, tags: string[]][] = [
	['Research and engineering', ['Research', 'Engineering', 'Data Science']],
	['Fundraising strategy', ['Industry']]
];

function list(posts: PostMeta[]): string {
	return posts
		.map((p) => `- [${p.title}](${absoluteUrl(postPath(p))}): ${p.seo_description}`)
		.join('\n');
}

export async function GET() {
	const posts = await getAllPosts();
	const grouped = SECTIONS.flatMap(([, tags]) => tags);
	const sections = [
		...SECTIONS.map(([heading, tags]) => ({
			heading,
			posts: posts.filter((p) => tags.includes(p.tag))
		})),
		// Everything else, so a new tag never silently drops out of the index.
		{ heading: 'Field notes', posts: posts.filter((p) => !grouped.includes(p.tag)) }
	].filter((s) => s.posts.length);

	const body = `${INTRO}\n${sections.map((s) => `## ${s.heading}\n\n${list(s.posts)}\n`).join('\n')}`;
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
