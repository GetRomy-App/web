import { getAllPosts, getPost } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/** Full Markdown text of every post, so answer engines can read and cite Rōmy without rendering JS. */
export async function GET() {
	const metas = await getAllPosts();
	const posts = (await Promise.all(metas.map((m) => getPost(m.slug)))).filter((p) => p !== null);

	const sections = posts.map((p) => {
		const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
		const header = [
			`# ${p.title}`,
			'',
			`URL: ${url}`,
			`Published: ${p.date}`,
			`Section: ${p.tag}`,
			p.keywords.length ? `Topics: ${p.keywords.join(', ')}` : null,
			p.seo_description ? `Summary: ${p.seo_description}` : null
		].filter((l) => l !== null);
		return `${header.join('\n')}\n\n${p.markdown}`;
	});

	const body = `# Rōmy: full text

> Rōmy is AI donor intelligence and prospect research for small nonprofits, by GetRomy LLC. ${SITE_URL}

${sections.join('\n\n---\n\n')}
`;
	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
