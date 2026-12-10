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
	/** SEO title tag (without brand suffix). Falls back to `title`. */
	seo_title: string;
	/** Meta description for search snippets. Falls back to `excerpt`. */
	seo_description: string;
	/** Target search phrases, primary first. */
	keywords: string[];
}

export interface Post extends PostMeta {
	content: string;
	/** Plain-text body for llms-full.txt and word counts. */
	text: string;
	wordCount: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function seoFields(data: Record<string, any>) {
	return {
		seo_title: typeof data.seo_title === 'string' ? data.seo_title : '',
		seo_description: typeof data.seo_description === 'string' ? data.seo_description : '',
		keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : []
	};
}

/** Markdown source -> readable plain text (for AI crawlers and word counts). */
function toPlainText(source: string): string {
	return source
		.replace(/\{%[\s\S]*?%\}/g, '')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
		.replace(/[*_`]/g, '')
		.trim();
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
			posts.push({
				slug: entry.name,
				title: data.title ?? entry.name,
				date: data.date ?? '',
				excerpt: data.excerpt ?? '',
				tag: data.tag ?? '',
				has_benchmarks: data.has_benchmarks ?? false,
				...seoFields(data)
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
		// The page template renders the post title as the one <h1>. Drop a duplicate
		// leading "# Title" from the body so each page has a single, visible H1.
		const first = ast.children[0];
		if (first?.type === 'heading' && first.attributes.level === 1) ast.children.shift();
		const transformed = Markdoc.transform(ast);
		const html = Markdoc.renderers.html(transformed);
		const text = toPlainText(markdocSource);

		return {
			slug,
			title: data.title ?? slug,
			date: data.date ?? '',
			excerpt: data.excerpt ?? '',
			tag: data.tag ?? '',
			has_benchmarks: data.has_benchmarks ?? false,
			...seoFields(data),
			content: html,
			text,
			wordCount: text.split(/\s+/).filter(Boolean).length
		};
	} catch {
		return null;
	}
}

/**
 * Pick related posts for internal linking: shared keywords first, then same tag,
 * then nearest in date. Deterministic so prerendered pages are stable.
 */
export function getRelatedPosts(post: PostMeta, pool: PostMeta[], count = 3): PostMeta[] {
	const kw = new Set(post.keywords.map((k) => k.toLowerCase()));
	const t = new Date(post.date).getTime();
	return pool
		.filter((p) => p.slug !== post.slug)
		.map((p) => {
			const shared = p.keywords.filter((k) => kw.has(k.toLowerCase())).length;
			const sameTag = p.tag && p.tag === post.tag ? 1 : 0;
			const days = Math.abs(new Date(p.date).getTime() - t) / 86_400_000;
			return { p, score: shared * 10 + sameTag * 3 - Math.min(days, 365) / 365 };
		})
		.sort((a, b) => b.score - a.score || a.p.slug.localeCompare(b.p.slug))
		.slice(0, count)
		.map((x) => x.p);
}
