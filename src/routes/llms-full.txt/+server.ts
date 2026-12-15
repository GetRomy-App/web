import { getAllPosts, getPostSource } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

// Full-text companion to /llms.txt: every published article as Markdown, so AI
// answer engines can read and cite Rōmy without executing JavaScript.
export async function GET() {
	const posts = await getAllPosts();
	const sections = await Promise.all(
		posts.map(async (p) => {
			const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog' : '/blog'}/${p.slug}`;
			const source = (await getPostSource(p.slug)) ?? '';
			// Drop Markdoc tags ({% ... %}) that carry no meaning outside the site.
			const text = source.replace(/\{%[\s\S]*?%\}/g, '').trim();
			return `---\n\nTitle: ${p.title}\nURL: ${url}\nPublished: ${p.date}\nSection: ${p.tag}\nSummary: ${p.excerpt}\n\n${text}\n`;
		})
	);

	const body = `# Rōmy — full text

> Rōmy is an AI donor intelligence and prospect research platform for small nonprofits, built by GetRomy LLC (${SITE_URL}). This file contains the full text of every article on the Rōmy blog and Labs. Index: ${SITE_URL}/llms.txt

${sections.join('\n')}`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
