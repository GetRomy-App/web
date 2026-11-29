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
	/** Optional SEO overrides (metadata only — never shown in the article body). */
	seo_title?: string;
	description?: string;
	keywords?: string[];
	updated?: string;
}

export interface Post extends PostMeta {
	content: string;
	wordCount: number;
	readingMinutes: number;
	/** Plain-text body, used for machine-readable feeds (llms-full.txt, RSS). */
	text: string;
}

function seoFields(data: Record<string, unknown>) {
	const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
	const keywords = Array.isArray(data.keywords)
		? data.keywords.filter((k): k is string => typeof k === 'string')
		: typeof data.keywords === 'string'
			? data.keywords
					.split(',')
					.map((k) => k.trim())
					.filter(Boolean)
			: undefined;
	return {
		seo_title: str(data.seo_title),
		description: str(data.description),
		keywords: keywords?.length ? keywords : undefined,
		updated: str(data.updated)
	};
}

/** The markdoc body opens with the post title as an H1; the page already renders it. One H1 per page. */
function stripLeadingH1(html: string): string {
	return html.replace(/^\s*(<article>\s*)?<h1[^>]*>[\s\S]*?<\/h1>/, '$1');
}

function htmlToText(html: string): string {
	return html
		.replace(/<\/(p|h[1-6]|li|blockquote|tr)>/g, '\n')
		.replace(/<[^>]+>/g, '')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/\n{3,}/g, '\n\n')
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
		const transformed = Markdoc.transform(ast);
		const html = stripLeadingH1(Markdoc.renderers.html(transformed));
		const text = htmlToText(html);
		const wordCount = text.split(/\s+/).filter(Boolean).length;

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
			wordCount,
			readingMinutes: Math.max(1, Math.round(wordCount / 230))
		};
	} catch {
		return null;
	}
}

/**
 * Up to `limit` other posts from the same section for internal linking.
 * Same-tag posts nearest in publish date come first (so every post links to
 * different neighbours instead of all pointing at the newest three).
 */
export function relatedPosts(all: PostMeta[], current: PostMeta, limit = 3): PostMeta[] {
	const pool = all.filter(
		(p) => p.slug !== current.slug && p.has_benchmarks === current.has_benchmarks
	);
	const t = new Date(current.date).getTime() || 0;
	const byDistance = (a: PostMeta, b: PostMeta) =>
		Math.abs((new Date(a.date).getTime() || 0) - t) -
		Math.abs((new Date(b.date).getTime() || 0) - t);
	const sameTag = pool.filter((p) => p.tag === current.tag).sort(byDistance);
	const others = pool.filter((p) => p.tag !== current.tag).sort(byDistance);
	return [...sameTag, ...others].slice(0, limit);
}
