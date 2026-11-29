import { getAllPosts, getPost } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/** Every article as plain text, for AI assistants that want the full corpus in one fetch. */
export async function GET() {
	const metas = await getAllPosts();
	const posts = (await Promise.all(metas.map((m) => getPost(m.slug)))).filter(
		(p): p is NonNullable<typeof p> => p !== null
	);

	const sections = posts.map((p) => {
		const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog/' : '/blog/'}${p.slug}`;
		return `# ${p.title}\n\nURL: ${url}\nPublished: ${p.date}\nSection: ${p.tag}\nPublisher: Rōmy (GetRomy LLC)\n\n${p.text}`;
	});

	const body = `# Rōmy — full text\n\n> Rōmy (${SITE_URL}) is an AI donor intelligence and prospect research platform for small nonprofits. Below is the full text of every article on the Rōmy blog and Rōmy Labs.\n\n---\n\n${sections.join('\n\n---\n\n')}\n`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
