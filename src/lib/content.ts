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
	/** Optional search-optimised <title> (brand is appended automatically). */
	seo_title?: string;
	/** Optional 140–158 char meta description; falls back to a trimmed excerpt. */
	seo_description?: string;
	/** Optional target search phrases (first = primary). */
	keywords: string[];
	/** Optional last-substantive-edit date (YYYY-MM-DD); falls back to `date`. */
	updated?: string;
}

export interface Post extends PostMeta {
	content: string;
	/** Plain-text body (for llms-full.txt, word count, etc.). */
	markdown: string;
	wordCount: number;
	readingMinutes: number;
}

function toStringArray(value: unknown): string[] {
	if (Array.isArray(value)) return value.map(String).filter(Boolean);
	if (typeof value === 'string')
		return value
			.split(',')
			.map((v) => v.trim())
			.filter(Boolean);
	return [];
}

function metaFrom(slug: string, data: Record<string, unknown>): PostMeta {
	const str = (v: unknown) =>
		v == null || v === ''
			? undefined
			: v instanceof Date
				? v.toISOString().slice(0, 10)
				: String(v);
	return {
		slug,
		title: str(data.title) ?? slug,
		date: str(data.date) ?? '',
		excerpt: str(data.excerpt) ?? '',
		tag: str(data.tag) ?? '',
		has_benchmarks: Boolean(data.has_benchmarks ?? false),
		seo_title: str(data.seo_title),
		seo_description: str(data.seo_description),
		keywords: toStringArray(data.keywords),
		updated: str(data.updated)
	};
}

/** The page template renders the title as the article <h1>; drop the duplicate leading markdown H1. */
function stripLeadingH1(source: string): string {
	return source.replace(/^\s*#\s+[^\n]*\n/, '');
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
			posts.push(metaFrom(entry.name, data));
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

		const body = stripLeadingH1(markdocSource);
		const ast = Markdoc.parse(body);
		const transformed = Markdoc.transform(ast);
		const html = Markdoc.renderers.html(transformed);
		const wordCount = body.split(/\s+/).filter(Boolean).length;

		return {
			...metaFrom(slug, data),
			content: html,
			markdown: body.trim(),
			wordCount,
			readingMinutes: Math.max(1, Math.round(wordCount / 230))
		};
	} catch {
		return null;
	}
}

/**
 * Related posts for internal linking: same tag + shared keywords first, then recency.
 * Never returns the post itself, and stays within the same section (blog vs labs).
 */
export async function getRelatedPosts(post: PostMeta, limit = 3): Promise<PostMeta[]> {
	const all = (await getAllPosts()).filter(
		(p) => p.slug !== post.slug && p.has_benchmarks === post.has_benchmarks
	);
	const kw = new Set(post.keywords.map((k) => k.toLowerCase()));
	const words = (k: string) => k.toLowerCase().split(/\s+/);
	const kwWords = new Set([...kw].flatMap(words));
	const score = (p: PostMeta) => {
		let s = 0;
		if (p.tag === post.tag) s += 1;
		for (const k of p.keywords) {
			if (kw.has(k.toLowerCase())) s += 4;
			s += words(k).filter((w) => w.length > 4 && kwWords.has(w)).length * 0.5;
		}
		return s;
	};
	return all
		.map((p) => ({ p, s: score(p) }))
		.sort((a, b) => b.s - a.s || new Date(b.p.date).getTime() - new Date(a.p.date).getTime())
		.slice(0, limit)
		.map(({ p }) => p);
}
