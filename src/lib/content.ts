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
	/** Optional search-engine title (brand suffix is appended by the page). */
	seo_title: string;
	/** Optional ≤160-char meta description; falls back to a trimmed excerpt. */
	seo_description: string;
	/** Optional per-post keyword phrases. */
	keywords: string[];
	/** Word count of the body (used for Article structured data). */
	word_count: number;
}

export interface Post extends PostMeta {
	content: string;
}

/** Trim text to a search-snippet-friendly length on a word boundary. */
export function toMetaDescription(text: string, max = 158): string {
	const clean = text
		.replace(/[*_`#>]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	return cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:—–-]+$/, '') + '…';
}

function countWords(source: string): number {
	return source
		.replace(/[#>*_`\[\]()-]/g, ' ')
		.split(/\s+/)
		.filter(Boolean).length;
}

function toMeta(slug: string, data: Record<string, unknown>, body: string): PostMeta {
	const excerpt = (data.excerpt as string) ?? '';
	return {
		slug,
		title: (data.title as string) ?? slug,
		date: (data.date as string) ?? '',
		excerpt,
		tag: (data.tag as string) ?? '',
		has_benchmarks: (data.has_benchmarks as boolean) ?? false,
		seo_title: (data.seo_title as string) ?? '',
		seo_description: (data.seo_description as string) || toMetaDescription(excerpt),
		keywords: Array.isArray(data.keywords) ? (data.keywords as string[]) : [],
		word_count: countWords(body)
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
			const { data, content } = matter(raw);
			posts.push(toMeta(entry.name, data, content));
		} catch {
			// skip entries without index.mdoc
		}
	}

	return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Up to `limit` other posts for internal "keep reading" links: the nearest
 * neighbours (by date) within the same tag, then other tags. Using neighbours
 * rather than "newest" spreads internal links across the whole archive.
 */
export async function getRelatedPosts(post: PostMeta, limit = 3): Promise<PostMeta[]> {
	const pool = (await getAllPosts()).filter((p) => p.has_benchmarks === post.has_benchmarks);
	const sameTag = pool.filter((p) => p.tag === post.tag);
	const idx = sameTag.findIndex((p) => p.slug === post.slug);
	const picks: PostMeta[] = [];
	for (let d = 1; picks.length < limit && d < sameTag.length; d++) {
		for (const j of [idx + d, idx - d]) {
			if (picks.length < limit && j >= 0 && j < sameTag.length) picks.push(sameTag[j]);
		}
	}
	const rest = pool.filter((p) => p.tag !== post.tag && p.slug !== post.slug);
	return [...picks, ...rest].slice(0, limit);
}

/** Raw Markdoc body (frontmatter stripped) — used by llms-full.txt. */
export async function getPostSource(slug: string): Promise<string | null> {
	try {
		const raw = await fs.readFile(path.join(CONTENT_DIR, slug, 'index.mdoc'), 'utf-8');
		return matter(raw).content.trim();
	} catch {
		return null;
	}
}

export async function getPost(slug: string): Promise<Post | null> {
	const filePath = path.join(CONTENT_DIR, slug, 'index.mdoc');
	try {
		const raw = await fs.readFile(filePath, 'utf-8');
		const { data, content: markdocSource } = matter(raw);

		const ast = Markdoc.parse(markdocSource);
		const transformed = Markdoc.transform(ast);
		// The page template renders the title as the only <h1>; drop the body's
		// duplicate leading "# Title" heading (previously hidden with CSS) and the
		// renderer's <article> wrapper (the page already provides one).
		const html = Markdoc.renderers
			.html(transformed)
			.replace(/^<article>/, '<div>')
			.replace(/<\/article>$/, '</div>')
			.replace(/^<div><h1>[\s\S]*?<\/h1>/, '<div>');

		return { ...toMeta(slug, data, markdocSource), content: html };
	} catch {
		return null;
	}
}
