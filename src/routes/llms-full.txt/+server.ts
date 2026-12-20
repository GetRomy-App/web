import { getAllPosts, getPost } from '$lib/content';
import { SITE } from '$lib/seo';

export const prerender = true;

/** Every post's full Markdown in one file, so AI answer engines can read and cite the whole archive. */
export async function GET() {
	const metas = await getAllPosts();
	const posts = await Promise.all(metas.map((m) => getPost(m.slug)));

	const sections = posts
		.filter((p) => p !== null)
		.map((p) => {
			const url = `${SITE}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
			const body = p.source.replace(/^#\s+.*\n+/, '');
			return `# ${p.title}\n\nURL: ${url}\nPublished: ${p.date}\nTopic: ${p.tag}\nSummary: ${p.excerpt}\n\n${body}`;
		});

	const body = `# Rōmy — full text of all posts

> Rōmy (getromy.app) is an AI donor intelligence and prospect research platform for small nonprofits, made by GetRomy LLC. Below is every post published on the Rōmy blog and Rōmy Labs, newest first.

${sections.join('\n\n---\n\n')}
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
