import { getAllPosts, getPostSource } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/** Every post's full Markdown in one file, for AI answer engines that ingest llms-full.txt. */
export async function GET() {
	const posts = await getAllPosts();

	const sections = await Promise.all(
		posts.map(async (p) => {
			const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog/' : '/blog/'}${p.slug}`;
			const source = (await getPostSource(p.slug)) ?? '';
			// Drop the leading H1 (it repeats the title printed above it).
			const text = source.replace(/^#\s+.*\n+/, '');
			return `# ${p.title}

Source: ${url}
Published: ${p.date}
Topic: ${p.tag}
Summary: ${p.excerpt.replace(/\s+/g, ' ').trim()}

${text}`;
		})
	);

	const body = `# Rōmy — full text of all posts

> Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. Website: ${SITE_URL}

${sections.join('\n\n---\n\n')}
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
