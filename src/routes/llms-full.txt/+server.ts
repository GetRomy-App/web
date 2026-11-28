import { getAllPosts, getPostSource, postPath } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/** Full-text companion to /llms.txt: every post as Markdown, newest first. */
export async function GET() {
	const posts = await getAllPosts();
	const sections = await Promise.all(
		posts.map(async (p) => {
			const src = (await getPostSource(p.slug)) ?? '';
			// The body repeats the title as an H1; drop it so each section has one heading.
			const bodyText = src.replace(/^#\s+.*\n+/, '');
			const meta = [
				`URL: ${SITE_URL}${postPath(p)}`,
				`Published: ${p.date}`,
				p.tag && `Category: ${p.tag}`,
				p.keywords.length && `Topics: ${p.keywords.join(', ')}`,
				`Summary: ${p.description}`
			].filter(Boolean);
			return [`# ${p.title}`, '', ...meta, '', bodyText].join('\n');
		})
	);

	const body = `# Rōmy — full text

> Rōmy is a donor intelligence and AI prospect research platform that helps small nonprofits find new major donors at a fraction of the cost of enterprise wealth screening. Site: ${SITE_URL}. Index: ${SITE_URL}/llms.txt

${sections.join('\n\n---\n\n')}
`;

	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
}
