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
	/** Search-result title and description. The on-page title and excerpt stay as written. */
	seo_title: string;
	seo_description: string;
	keywords: string[];
}

function toMeta(slug: string, data: Record<string, unknown>): PostMeta {
	const text = (value: unknown, fallback = '') => (typeof value === 'string' ? value : fallback);
	const title = text(data.title, slug);
	const excerpt = text(data.excerpt);
	return {
		slug,
		title,
		date: text(data.date),
		excerpt,
		tag: text(data.tag),
		has_benchmarks: data.has_benchmarks === true,
		seo_title: text(data.seo_title) || title,
		seo_description: text(data.seo_description) || excerpt,
		keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : []
	};
}

/** Benchmark posts live under /labs, everything else under /blog. */
export function postPath(post: Pick<PostMeta, 'slug' | 'has_benchmarks'>): string {
	return post.has_benchmarks ? `/labs/blog/${post.slug}` : `/blog/${post.slug}`;
}

const STOPWORDS = new Set(['a', 'an', 'and', 'for', 'from', 'in', 'of', 'on', 'the', 'to', 'your']);

function topicWords(post: PostMeta): Set<string> {
	const text = `${post.seo_title} ${post.keywords.join(' ')}`.toLowerCase();
	const words = text.match(/[\p{L}\p{N}]+/gu) ?? [];
	return new Set(words.map((w) => w.replace(/s$/, '')).filter((w) => w && !STOPWORDS.has(w)));
}

/** Posts sharing the most topic words with this one; rare words count for more than common ones. */
export async function getRelatedPosts(
	slug: string,
	limit = 3
): Promise<{ title: string; path: string }[]> {
	const topics = (await getAllPosts()).map((post) => ({ post, words: topicWords(post) }));
	const current = topics.find((t) => t.post.slug === slug);
	if (!current) return [];

	const frequency = new Map<string, number>();
	for (const { words } of topics) {
		for (const word of words) frequency.set(word, (frequency.get(word) ?? 0) + 1);
	}

	return topics
		.filter((t) => t.post.slug !== slug)
		.map(({ post, words }) => {
			let score = 0;
			for (const word of words) {
				if (current.words.has(word)) score += Math.log(topics.length / frequency.get(word)!);
			}
			return { post, score: score / Math.sqrt(words.size || 1) };
		})
		.sort((a, b) => b.score - a.score)
		.slice(0, limit)
		.map(({ post }) => ({ title: post.title, path: postPath(post) }));
}

export interface Post extends PostMeta {
	content: string;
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
		// Posts repeat their title as a leading "# Heading". The page template already renders the
		// <h1> (and hid this copy with CSS), so drop it: one <h1> per page.
		const html = Markdoc.renderers
			.html(transformed)
			.replace(/^<article><h1>.*?<\/h1>/s, '<article>');

		return {
			...toMeta(slug, data),
			content: html
		};
	} catch {
		return null;
	}
}
