import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import Markdoc from '@markdoc/markdoc';
import { snippet } from '$lib/seo';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');

export interface PostMeta {
	slug: string;
	title: string;
	date: string;
	excerpt: string;
	tag: string;
	has_benchmarks: boolean;
	/** Search-result title and description; not shown on the page itself. */
	seo_title: string;
	seo_description: string;
	keywords: string[];
}

export interface Post extends PostMeta {
	content: string;
	wordCount: number;
}

function toMeta(slug: string, data: Record<string, any>): PostMeta {
	const title = data.title ?? slug;
	const excerpt = data.excerpt ?? '';
	return {
		slug,
		title,
		date: data.date ?? '',
		excerpt,
		tag: data.tag ?? '',
		has_benchmarks: data.has_benchmarks ?? false,
		seo_title: data.seo_title || title,
		seo_description: data.seo_description || snippet(excerpt),
		keywords: Array.isArray(data.keywords) ? data.keywords : []
	};
}

export async function getAllPosts(): Promise<PostMeta[]> {
	let entries: Awaited<ReturnType<typeof fs.readdir>>;
	try {
		entries = await fs.readdir(CONTENT_DIR, { withFileTypes: true });
	} catch {
		return [];
	}

	const posts: PostMeta[] = [];

	for (const entry of entries) {
		if (!entry.isDirectory()) continue;

		const filePath = path.join(CONTENT_DIR, entry.name, 'index.mdoc');
		try {
			const raw = await fs.readFile(filePath, 'utf-8');
			const { data } = matter(raw);
			posts.push(toMeta(entry.name, data));
		} catch {
			// skip entries without index.mdoc
		}
	}

	return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPost(slug: string): Promise<Post | null> {
	const filePath = path.join(CONTENT_DIR, slug, 'index.mdoc');
	try {
		const raw = await fs.readFile(filePath, 'utf-8');
		const { data, content: markdocSource } = matter(raw);

		const ast = Markdoc.parse(markdocSource);
		const transformed = Markdoc.transform(ast);
		// The page template renders the title as its <h1>; the copy that opens each
		// post body was hidden with CSS, so drop it and keep one <h1> per page.
		const html = Markdoc.renderers
			.html(transformed)
			.replace(/^(<article>)?\s*<h1[^>]*>[\s\S]*?<\/h1>/, '$1');

		return {
			...toMeta(slug, data),
			content: html,
			wordCount: markdocSource.split(/\s+/).filter(Boolean).length
		};
	} catch {
		return null;
	}
}
