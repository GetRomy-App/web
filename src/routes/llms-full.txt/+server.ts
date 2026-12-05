import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { getAllPosts } from '$lib/content';
import { LLMS_HEADER, postUrl, textResponse } from '$lib/llms';

export const prerender = true;

/** Every article's full markdown source, for AI answer engines that ingest llms-full.txt. */
export async function GET() {
	const posts = await getAllPosts();
	const parts = [LLMS_HEADER, '\n# Articles\n'];
	for (const p of posts) {
		const raw = await fs.readFile(
			path.join(process.cwd(), 'content', 'posts', p.slug, 'index.mdoc'),
			'utf-8'
		);
		const { content } = matter(raw);
		parts.push(
			`\n---\n\nURL: ${postUrl(p)}\nPublished: ${p.date}\nSection: ${p.tag}\n\n${content.trim()}\n`
		);
	}
	return textResponse(parts.join(''));
}
