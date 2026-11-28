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
	/** SEO-only <title> override (no brand suffix). Falls back to `title`. */
	seo_title: string;
	/** SEO-only meta description. Falls back to `excerpt`. */
	description: string;
	/** Target search phrases for this post. */
	keywords: string[];
	/** Last substantive update, if different from `date`. */
	updated: string;
}

export interface Post extends PostMeta {
	content: string;
	wordCount: number;
}

function seoFields(data: Record<string, unknown>, title: string, excerpt: string) {
	const kw = data.keywords;
	return {
		seo_title: typeof data.seo_title === 'string' && data.seo_title ? data.seo_title : title,
		description:
			typeof data.description === 'string' && data.description ? data.description : excerpt,
		keywords: Array.isArray(kw) ? kw.map(String) : typeof kw === 'string' ? kw.split(',') : [],
		updated: typeof data.updated === 'string' ? data.updated : ''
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
			const title = data.title ?? entry.name;
			const excerpt = data.excerpt ?? '';
			posts.push({
				slug: entry.name,
				title,
				date: data.date ?? '',
				excerpt,
				tag: data.tag ?? '',
				has_benchmarks: data.has_benchmarks ?? false,
				...seoFields(data, title, excerpt)
			});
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

		const title = data.title ?? slug;
		const excerpt = data.excerpt ?? '';
		return {
			slug,
			title,
			date: data.date ?? '',
			excerpt,
			tag: data.tag ?? '',
			has_benchmarks: data.has_benchmarks ?? false,
			...seoFields(data, title, excerpt),
			content: html,
			wordCount: markdocSource.split(/\s+/).filter(Boolean).length
		};
	} catch {
		return null;
	}
}

/** Raw Markdoc body (frontmatter stripped) — used for llms-full.txt and feeds. */
export async function getPostSource(slug: string): Promise<string | null> {
	try {
		const raw = await fs.readFile(path.join(CONTENT_DIR, slug, 'index.mdoc'), 'utf-8');
		return matter(raw).content.trim();
	} catch {
		return null;
	}
}

/** Public URL path for a post (benchmark posts live under /labs). */
export function postPath(post: Pick<PostMeta, 'slug' | 'has_benchmarks'>): string {
	return post.has_benchmarks ? `/labs/blog/${post.slug}` : `/blog/${post.slug}`;
}
