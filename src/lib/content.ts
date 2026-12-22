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
	/** Search-result title and description; the on-page title and excerpt are separate. */
	seo_title: string;
	seo_description: string;
	keywords: string[];
}

export interface Post extends PostMeta {
	content: string;
}

function toMeta(slug: string, data: Record<string, unknown>): PostMeta {
	const title = String(data.title ?? slug);
	const excerpt = String(data.excerpt ?? '');
	return {
		slug,
		title,
		date: String(data.date ?? ''),
		excerpt,
		tag: String(data.tag ?? ''),
		has_benchmarks: Boolean(data.has_benchmarks ?? false),
		// `||`, not `??`: the CMS saves an untouched field as an empty string.
		seo_title: String(data.seo_title || title),
		seo_description: String(data.seo_description || excerpt),
		keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : []
	};
}

/** Root-relative URL of a post. Benchmark posts live under /labs. */
export function postPath(post: PostMeta): string {
	return post.has_benchmarks ? `/labs/blog/${post.slug}` : `/blog/${post.slug}`;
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
		// The page template renders the title as the h1, so drop the copy that opens each body.
		const [first] = ast.children;
		if (first?.type === 'heading' && first.attributes.level === 1) ast.children.shift();
		const transformed = Markdoc.transform(ast);
		const html = Markdoc.renderers.html(transformed);

		return {
			...toMeta(slug, data),
			content: html
		};
	} catch {
		return null;
	}
}

/** Posts sharing the most keywords, weighting rare keywords higher; ties go to the newest. */
export async function getRelatedPosts(post: PostMeta, limit = 4): Promise<PostMeta[]> {
	const posts = (await getAllPosts()).filter((p) => !p.has_benchmarks);
	const frequency = new Map<string, number>();
	for (const keyword of posts.flatMap((p) => p.keywords)) {
		frequency.set(keyword, (frequency.get(keyword) ?? 0) + 1);
	}

	return posts
		.filter((p) => p.slug !== post.slug)
		.map((p) => ({
			post: p,
			score: p.keywords
				.filter((k) => post.keywords.includes(k))
				.reduce((sum, k) => sum + 1 / (frequency.get(k) ?? 1), 0)
		}))
		.filter(({ score }) => score > 0)
		.sort((a, b) => b.score - a.score)
		.slice(0, limit)
		.map(({ post }) => post);
}
