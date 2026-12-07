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
	/** Search-optimised <title> (falls back to title). */
	seo_title: string;
	/** Meta description, ~150 chars (falls back to a clamped excerpt). */
	seo_description: string;
	keywords: string[];
	/** Optional last-updated date (falls back to date). */
	updated: string;
}

export interface Post extends PostMeta {
	content: string;
	wordCount: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function metaFrom(slug: string, data: Record<string, any>): PostMeta {
	return {
		slug,
		title: data.title ?? slug,
		date: data.date ?? '',
		excerpt: data.excerpt ?? '',
		tag: data.tag ?? '',
		has_benchmarks: data.has_benchmarks ?? false,
		seo_title: data.seo_title ?? '',
		seo_description: data.seo_description ?? '',
		keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
		updated: data.updated ?? ''
	};
}

/** Pick related posts: shared keywords first, then same tag, then recency. */
export function relatedPosts(post: PostMeta, all: PostMeta[], count = 3): PostMeta[] {
	const kw = new Set(post.keywords.map((k) => k.toLowerCase()));
	return all
		.filter((p) => p.slug !== post.slug && p.has_benchmarks === post.has_benchmarks)
		.map((p) => {
			const shared = p.keywords.filter((k) => kw.has(k.toLowerCase())).length;
			return { p, score: shared * 10 + (p.tag === post.tag ? 1 : 0) };
		})
		.sort(
			(a, b) => b.score - a.score || new Date(b.p.date).getTime() - new Date(a.p.date).getTime()
		)
		.slice(0, count)
		.map((x) => x.p);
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

		const ast = Markdoc.parse(markdocSource);
		const transformed = Markdoc.transform(ast);
		// The page renders the title as its own <h1>; drop the body's leading duplicate
		// (it was already hidden with CSS) so each post has exactly one <h1>.
		const html = Markdoc.renderers
			.html(transformed)
			.replace(/^(\s*<article>\s*)<h1>[\s\S]*?<\/h1>/, '$1');

		return {
			...metaFrom(slug, data),
			content: html,
			wordCount: markdocSource.split(/\s+/).filter(Boolean).length
		};
	} catch {
		return null;
	}
}
