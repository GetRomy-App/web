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
	/** Search-result title (without brand). Falls back to `title`. */
	seo_title: string;
	/** Meta description (~155 chars). Falls back to a trimmed excerpt. */
	description: string;
	keywords: string[];
	/** File mtime, used as dateModified when newer than `date`. */
	updated: string;
	wordCount: number;
}

export interface Post extends PostMeta {
	content: string;
}

function toStringArray(value: unknown): string[] {
	if (Array.isArray(value)) return value.map(String).filter(Boolean);
	if (typeof value === 'string')
		return value
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean);
	return [];
}

function clampDescription(text: string, max = 158): string {
	const clean = text.replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const sentence = cut.lastIndexOf('. ');
	if (sentence > max * 0.6) return cut.slice(0, sentence + 1);
	return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—–-]+$/, '') + '…';
}

/** Drop the leading `# Title` line — the page template renders the title as the real <h1>. */
export function stripLeadingH1(source: string): string {
	return source.replace(/^\s*#\s+[^\n]*\n+/, '');
}

function countWords(source: string): number {
	return source.split(/\s+/).filter(Boolean).length;
}

function toMeta(slug: string, data: Record<string, unknown>, body: string, mtime: Date): PostMeta {
	const title = (data.title as string) ?? slug;
	const excerpt = (data.excerpt as string) ?? '';
	return {
		slug,
		title,
		date: (data.date as string) ?? '',
		excerpt,
		tag: (data.tag as string) ?? '',
		has_benchmarks: (data.has_benchmarks as boolean) ?? false,
		seo_title: (data.seo_title as string) || title,
		description: (data.description as string) || clampDescription(excerpt),
		keywords: toStringArray(data.keywords),
		updated: mtime.toISOString(),
		wordCount: countWords(stripLeadingH1(body))
	};
}

async function readPostFile(slug: string) {
	const filePath = path.join(CONTENT_DIR, slug, 'index.mdoc');
	const raw = await fs.readFile(filePath, 'utf-8');
	const stat = await fs.stat(filePath);
	const { data, content } = matter(raw);
	return { data, content, mtime: stat.mtime };
}

export async function getAllPosts(): Promise<PostMeta[]> {
	let entries: import('fs').Dirent[];
	try {
		entries = await fs.readdir(CONTENT_DIR, { withFileTypes: true });
	} catch {
		return [];
	}

	const posts: PostMeta[] = [];

	for (const entry of entries) {
		if (!entry.isDirectory()) continue;
		try {
			const { data, content, mtime } = await readPostFile(entry.name);
			posts.push(toMeta(entry.name, data, content, mtime));
		} catch {
			// skip entries without index.mdoc
		}
	}

	return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPost(slug: string): Promise<Post | null> {
	try {
		const { data, content: markdocSource, mtime } = await readPostFile(slug);

		// The template renders the title as the page's only <h1>; drop the duplicate from the body.
		const ast = Markdoc.parse(stripLeadingH1(markdocSource));
		const transformed = Markdoc.transform(ast);
		const html = Markdoc.renderers.html(transformed);

		return { ...toMeta(slug, data, markdocSource, mtime), content: html };
	} catch {
		return null;
	}
}

/** Raw Markdoc/Markdown source of a post (for llms-full.txt). */
export async function getPostSource(slug: string): Promise<string | null> {
	try {
		const { content } = await readPostFile(slug);
		return stripLeadingH1(content).trim();
	} catch {
		return null;
	}
}

/**
 * Pick related posts for internal linking: shared keywords score highest, then same tag,
 * then recency. Deterministic so prerendered output is stable.
 */
export function relatedPosts(current: PostMeta, all: PostMeta[], count = 3): PostMeta[] {
	const mine = new Set(current.keywords.map((k) => k.toLowerCase()));
	return all
		.filter((p) => p.slug !== current.slug && p.has_benchmarks === current.has_benchmarks)
		.map((p) => {
			const shared = p.keywords.filter((k) => mine.has(k.toLowerCase())).length;
			const score = shared * 10 + (p.tag === current.tag ? 1 : 0);
			return { p, score };
		})
		.sort((a, b) => b.score - a.score || (a.p.date < b.p.date ? 1 : -1))
		.slice(0, count)
		.map(({ p }) => p);
}
