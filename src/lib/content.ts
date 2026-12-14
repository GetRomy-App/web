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
	/** Optional search-facing title (≤60 chars). Falls back to `title`. */
	seo_title: string;
	/** Optional search-facing meta description (≤158 chars). Falls back to `excerpt`. */
	seo_description: string;
	/** Optional target keyword phrases, most important first. */
	keywords: string[];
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
		keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : []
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
			wordCount: markdocSource.split(/\s+/).filter(Boolean).length
		};
	} catch {
		return null;
	}
}

/** Rank other posts by keyword/tag overlap for internal linking. */
export function relatedPosts(post: PostMeta, all: PostMeta[], limit = 3): PostMeta[] {
	const mine = new Set(post.keywords.map((k) => k.toLowerCase()));
	const words = new Set(
		post.keywords.flatMap((k) => k.toLowerCase().split(/\s+/)).filter((w) => w.length > 3)
	);
	return all
		.filter((p) => p.slug !== post.slug && p.has_benchmarks === post.has_benchmarks)
		.map((p) => {
			let score = 0;
			for (const k of p.keywords) {
				const kl = k.toLowerCase();
				if (mine.has(kl)) score += 5;
				for (const w of kl.split(/\s+/)) if (words.has(w)) score += 1;
			}
			if (p.tag === post.tag) score += 1;
			return { p, score };
		})
		.sort((a, b) => b.score - a.score || (a.p.date < b.p.date ? 1 : -1))
		.slice(0, limit)
		.map((x) => x.p);
}
