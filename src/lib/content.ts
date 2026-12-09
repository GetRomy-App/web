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
	/** Optional SEO overrides — metadata only, never rendered as body copy. */
	seo_title: string;
	seo_description: string;
	keywords: string[];
	updated: string;
}

export interface Post extends PostMeta {
	content: string;
	/** Raw Markdoc/Markdown body, for llms-full.txt and feeds. */
	markdown: string;
	wordCount: number;
	readingMinutes: number;
}

function toMeta(slug: string, data: Record<string, unknown>): PostMeta {
	const str = (v: unknown) =>
		typeof v === 'string' ? v : v instanceof Date ? v.toISOString().slice(0, 10) : '';
	return {
		slug,
		title: str(data.title) || slug,
		date: str(data.date),
		excerpt: str(data.excerpt),
		tag: str(data.tag),
		has_benchmarks: Boolean(data.has_benchmarks),
		seo_title: str(data.seo_title),
		seo_description: str(data.seo_description),
		keywords: Array.isArray(data.keywords)
			? data.keywords.filter((k): k is string => typeof k === 'string')
			: [],
		updated: str(data.updated)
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

		const wordCount = markdocSource.split(/\s+/).filter(Boolean).length;

		return {
			...toMeta(slug, data),
			content: html,
			markdown: markdocSource.trim(),
			wordCount,
			readingMinutes: Math.max(1, Math.round(wordCount / 230))
		};
	} catch {
		return null;
	}
}
