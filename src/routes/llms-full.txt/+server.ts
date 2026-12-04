import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { getAllPosts } from '$lib/content';
import { SITE_URL } from '$lib/seo';

export const prerender = true;

/** /llms-full.txt — every post's full source text, for AI answer engines. */
export async function GET() {
	const posts = await getAllPosts();
	const parts: string[] = [
		'# Rōmy — full text',
		'',
		'> Rōmy is AI donor intelligence for small nonprofits: prospect research, wealth indicators, giving history and affinity signals to find major donors at a fraction of the cost.',
		''
	];

	for (const p of posts) {
		const raw = await fs.readFile(
			path.join(process.cwd(), 'content', 'posts', p.slug, 'index.mdoc'),
			'utf-8'
		);
		const body = matter(raw)
			.content.replace(/\{%[^%]*%\}/g, '')
			.trim();
		const url = `${SITE_URL}${p.has_benchmarks ? '/labs/blog/' : '/blog/'}${p.slug}`;
		parts.push(
			'---',
			'',
			`URL: ${url}`,
			`Published: ${p.date}`,
			`Section: ${p.tag}`,
			p.keywords.length ? `Topics: ${p.keywords.join(', ')}` : '',
			'',
			body,
			''
		);
	}

	return new Response(parts.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n'), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
}
