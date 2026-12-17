import { getAllPosts, getPost } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/** Full plain-text corpus of every post, for AI answer engines that ingest llms-full.txt. */
export async function GET() {
	const metas = await getAllPosts();
	const posts = await Promise.all(metas.map((m) => getPost(m.slug)));
	const sections = posts
		.filter((p): p is NonNullable<typeof p> => Boolean(p))
		.map((p) => {
			const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
			return [
				`# ${p.title}`,
				'',
				`URL: ${url}`,
				`Published: ${p.date}`,
				`Section: ${p.tag}`,
				p.summary ? `Summary: ${p.summary}` : null,
				p.keywords.length ? `Topics: ${p.keywords.join(', ')}` : null,
				'',
				p.text.replace(/^#\s.*\n+/, ''),
				''
			]
				.filter((l) => l !== null)
				.join('\n');
		});

	const body = `# Rōmy — full text of the blog and research

> Rōmy is a donor intelligence platform that helps small nonprofits find new major donors at a fraction of the cost of existing solutions. Source: ${SITE_URL}

${sections.join('\n---\n\n')}`;
	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
}
