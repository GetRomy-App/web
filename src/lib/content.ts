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
	/** Optional SEO overrides from frontmatter. */
	seo_title: string;
	seo_description: string;
	keywords: string[];
}

export interface Post extends PostMeta {
	content: string;
	wordCount: number;
	readingMinutes: number;
}

function parseKeywords(value: unknown): string[] {
	if (Array.isArray(value))
		return value
			.map(String)
			.map((k) => k.trim())
			.filter(Boolean);
	if (typeof value === 'string')
		return value
			.split(',')
			.map((k) => k.trim())
			.filter(Boolean);
	return [];
}

function toMeta(slug: string, data: Record<string, unknown>): PostMeta {
	return {
		slug,
		title: (data.title as string) ?? slug,
		date: (data.date as string) ?? '',
		excerpt: (data.excerpt as string) ?? '',
		tag: (data.tag as string) ?? '',
		has_benchmarks: (data.has_benchmarks as boolean) ?? false,
		seo_title: (data.seo_title as string) ?? '',
		seo_description: (data.seo_description as string) ?? '',
		keywords: parseKeywords(data.keywords)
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
			wordCount,
			readingMinutes: Math.max(1, Math.round(wordCount / 230))
		};
	} catch {
		return null;
	}
}

/**
 * Pick related posts for internal linking: same tag first (newest first),
 * then the newest posts from the same section to fill.
 */
export function relatedPosts(all: PostMeta[], current: PostMeta, count = 3): PostMeta[] {
	const pool = all.filter(
		(p) => p.slug !== current.slug && p.has_benchmarks === current.has_benchmarks
	);
	const sameTag = pool.filter((p) => p.tag === current.tag);
	// Rotate through same-tag posts starting just after the current post so
	// links are spread across the archive instead of always hitting the newest.
	const idx = all.findIndex((p) => p.slug === current.slug);
	const rotated = [
		...sameTag.filter((p) => all.indexOf(p) > idx),
		...sameTag.filter((p) => all.indexOf(p) < idx)
	];
	const picked = rotated.slice(0, count);
	for (const p of pool) {
		if (picked.length >= count) break;
		if (!picked.includes(p)) picked.push(p);
	}
	return picked;
}
