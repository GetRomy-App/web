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
	/** Search-facing title (falls back to `title`). Brand suffix is added by the template. */
	seo_title: string;
	/** Meta description, ~155 chars (falls back to `excerpt`). */
	seo_description: string;
	/** Comma-separated keyword phrases, most important first. */
	keywords: string;
	/** Optional last-modified date (falls back to `date`). */
	updated: string;
}

export interface Post extends PostMeta {
	content: string;
	/** Raw Markdoc/Markdown body — used for llms-full.txt and word counts. */
	source: string;
	wordCount: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toMeta(slug: string, data: Record<string, any>): PostMeta {
	const str = (v: unknown) =>
		v == null ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : String(v);
	return {
		slug,
		title: data.title ?? slug,
		date: str(data.date),
		excerpt: data.excerpt ?? '',
		tag: data.tag ?? '',
		has_benchmarks: data.has_benchmarks ?? false,
		seo_title: str(data.seo_title) || (data.title ?? slug),
		seo_description: str(data.seo_description) || (data.excerpt ?? ''),
		keywords: str(data.keywords),
		updated: str(data.updated) || str(data.date)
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
		const html = Markdoc.renderers.html(transformed);

		return {
			...toMeta(slug, data),
			content: html,
			source: markdocSource.trim(),
			wordCount: markdocSource.split(/\s+/).filter(Boolean).length
		};
	} catch {
		return null;
	}
}
