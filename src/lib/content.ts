import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import Markdoc from '@markdoc/markdoc';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');

export interface PostMeta {
	slug: string;
	title: string;
	date: string;
	excerpt: string;
	tag: string;
	has_benchmarks: boolean;
	/** Optional search-result title (falls back to `title`). Metadata only — never rendered on the page. */
	seo_title: string;
	/** Optional meta description (falls back to `excerpt`). Metadata only. */
	seo_description: string;
	/** Optional comma-separated topical keywords. */
	keywords: string;
	/** Optional last-updated date (falls back to `date`). */
	updated: string;
}

export interface Post extends PostMeta {
	content: string;
	wordCount: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toMeta(slug: string, data: Record<string, any>): PostMeta {
	return {
		slug,
		title: data.title ?? slug,
		date: data.date ?? '',
		excerpt: data.excerpt ?? '',
		tag: data.tag ?? '',
		has_benchmarks: data.has_benchmarks ?? false,
		seo_title: data.seo_title ?? '',
		seo_description: data.seo_description ?? '',
		keywords: data.keywords ?? '',
		updated: data.updated ?? ''
	};
}

function countWords(html: string): number {
	const text = html
		.replace(/<[^>]+>/g, ' ')
		.replace(/&[a-z#0-9]+;/gi, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	return text ? text.split(' ').length : 0;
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
		const html = Markdoc.renderers.html(transformed);

		return { ...toMeta(slug, data), content: html, wordCount: countWords(html) };
	} catch {
		return null;
	}
}
