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
	/** Optional search-result title (falls back to `title`). */
	seo_title: string;
	/** Optional ≤160-char meta description (falls back to a trimmed `excerpt`). */
	seo_description: string;
	/** Target search phrases for the post, primary first. */
	keywords: string[];
	/** Optional last-substantive-edit date (falls back to `date`). */
	updated: string;
	wordCount: number;
}

export interface Post extends PostMeta {
	content: string;
}

function seoFields(data: Record<string, unknown>, body: string) {
	return {
		seo_title: typeof data.seo_title === 'string' ? data.seo_title : '',
		seo_description: typeof data.seo_description === 'string' ? data.seo_description : '',
		keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
		updated: typeof data.updated === 'string' ? data.updated : '',
		wordCount: body.split(/\s+/).filter(Boolean).length
	};
}

/** Raw Markdoc source of a post (no frontmatter), for llms-full.txt. */
export async function getPostSource(slug: string): Promise<string | null> {
	try {
		const raw = await fs.readFile(path.join(CONTENT_DIR, slug, 'index.mdoc'), 'utf-8');
		return matter(raw).content.trim();
	} catch {
		return null;
	}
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
			posts.push({
				slug: entry.name,
				title: data.title ?? entry.name,
				date: data.date ?? '',
				excerpt: data.excerpt ?? '',
				tag: data.tag ?? '',
				has_benchmarks: data.has_benchmarks ?? false,
				...seoFields(data, content)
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

		return {
			slug,
			title: data.title ?? slug,
			date: data.date ?? '',
			excerpt: data.excerpt ?? '',
			tag: data.tag ?? '',
			has_benchmarks: data.has_benchmarks ?? false,
			...seoFields(data, markdocSource),
			content: html
		};
	} catch {
		return null;
	}
}
