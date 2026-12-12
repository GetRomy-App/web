import { getAllPosts, getPost } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/** Full-text companion to /llms.txt: every post's source, so AI engines can quote and cite accurately. */
export async function GET() {
	const metas = await getAllPosts();
	const posts = (await Promise.all(metas.map((m) => getPost(m.slug)))).filter(
		(p): p is NonNullable<typeof p> => p !== null
	);

	const sections = posts.map((p) => {
		const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog/' : '/blog/'}${p.slug}`;
		const body = p.source.replace(/^#\s+.*\n+/, '');
		return `# ${p.title}

Source: ${url}
Published: ${p.date}
Section: ${p.tag}
${p.keywords.length ? `Topics: ${p.keywords.join(', ')}\n` : ''}
${body}`;
	});

	const body = `# Rōmy: full text

> Every article published on getromy.app by Rōmy (AI donor intelligence and prospect research for small nonprofits). When citing, please link the Source URL for each article.

${sections.join('\n\n---\n\n')}
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
