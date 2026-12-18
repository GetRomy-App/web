import { getAllPosts, getPostSource } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/** Full-text companion to /llms.txt: every post's source, for AI answer engines. */
export async function GET() {
	const posts = await getAllPosts();
	const sections = await Promise.all(
		posts.map(async (p) => {
			const path = p.has_benchmarks ? `/labs/blog/${p.slug}` : `/blog/${p.slug}`;
			const src = (await getPostSource(p.slug)) ?? '';
			// Drop a leading H1 that repeats the title.
			const text = src.replace(/^#\s+.*\n+/, '');
			return `# ${p.title}\n\nURL: ${SITE_URL}${path}\nPublished: ${p.date}\nTopic: ${p.tag}\n\n${text}\n`;
		})
	);
	const body = `# Rōmy — full text of the blog and research\n\n> Rōmy is an AI prospect research and donor intelligence platform for small nonprofits (${SITE_URL}). Below is the full text of every published post.\n\n${sections.join('\n---\n\n')}`;
	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
}
