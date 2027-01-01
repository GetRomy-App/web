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
	/** Search-result title and description. They fall back to the visible title and excerpt. */
	seo_title: string;
	seo_description: string;
	/** Search topics, most important first. Also drives related-post links. */
	keywords: string[];
}

export interface Post extends PostMeta {
	content: string;
	word_count: number;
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
		seo_description: data.seo_description || excerpt,
		keywords: data.keywords ?? []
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

		// The page header already renders the title as the h1, so drop the body's own copy
		// (previously hidden with CSS) to leave exactly one h1 in the HTML.
		const ast = Markdoc.parse(markdocSource);
		const first = ast.children[0];
		if (first?.type === 'heading' && first.attributes.level === 1) ast.children.shift();
		const transformed = Markdoc.transform(ast);
		const html = Markdoc.renderers.html(transformed);

		return {
			...toMeta(slug, data),
			word_count: markdocSource.split(/\s+/).filter(Boolean).length,
			content: html
		};
	} catch {
		return null;
	}
}

const STOP_WORDS = new Set(['a', 'after', 'and', 'for', 'from', 'in', 'of', 'the', 'to', 'with']);

function topicWords(post: PostMeta): Set<string> {
	const words = post.keywords.join(' ').toLowerCase().split(/[^a-z0-9]+/);
	return new Set(words.filter((w) => w && !STOP_WORDS.has(w)).map((w) => w.replace(/s$/, '')));
}

/**
 * The posts closest in topic to `slug`. Rare keywords count for more than ones nearly every
 * post shares ("donor"), and ties go to the newer post.
 */
export function getRelatedPosts(slug: string, posts: PostMeta[], limit = 4): PostMeta[] {
	const topics = new Map(posts.map((p) => [p.slug, topicWords(p)]));
	const own = topics.get(slug);
	if (!own) return [];

	const frequency = new Map<string, number>();
	for (const words of topics.values()) {
		for (const w of words) frequency.set(w, (frequency.get(w) ?? 0) + 1);
	}

	const score = (p: PostMeta) =>
		[...topics.get(p.slug)!]
			.filter((w) => own.has(w))
			.reduce((sum, w) => sum + Math.log(posts.length / frequency.get(w)!), 0);

	return posts
		.filter((p) => p.slug !== slug)
		.map((post) => ({ post, score: score(post) }))
		.sort((a, b) => b.score - a.score)
		.slice(0, limit)
		.map(({ post }) => post);
}
