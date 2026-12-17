import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import Markdoc, { type Node as MarkdocNode, type Config as MarkdocConfig } from '@markdoc/markdoc';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');

export interface PostMeta {
	slug: string;
	title: string;
	date: string;
	excerpt: string;
	tag: string;
	has_benchmarks: boolean;
	/** Optional search-optimised <title> (without brand suffix). Falls back to title. */
	seo_title: string;
	/** Optional meta description (≤160 chars). Falls back to a clipped excerpt. */
	description: string;
	/** Optional target search phrases, primary first. */
	keywords: string[];
	/** Optional one- or two-sentence key takeaway, surfaced to AI answer engines. */
	summary: string;
	/** Optional last-updated date (YYYY-MM-DD). */
	updated: string;
}

export interface Post extends PostMeta {
	content: string;
	/** Plain-text body (markdown stripped), used for llms-full.txt and word counts. */
	text: string;
	wordCount: number;
	readingMinutes: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function meta(slug: string, data: Record<string, any>): PostMeta {
	return {
		slug,
		title: data.title ?? slug,
		date: data.date ?? '',
		excerpt: data.excerpt ?? '',
		tag: data.tag ?? '',
		has_benchmarks: data.has_benchmarks ?? false,
		seo_title: data.seo_title ?? '',
		description: data.description ?? '',
		keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
		summary: data.summary ?? '',
		updated: data.updated ?? ''
	};
}

function slugify(input: string): string {
	return input
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-');
}

function extractText(node: unknown): string {
	if (typeof node === 'string') return node;
	if (Array.isArray(node)) return node.map(extractText).join('');
	if (node && typeof node === 'object') {
		const tag = node as { children?: unknown };
		if (Array.isArray(tag.children)) return tag.children.map(extractText).join('');
	}
	return '';
}

/** Give every heading a stable id so sections can be deep-linked and cited. */
const markdocConfig = {
	nodes: {
		heading: {
			...Markdoc.nodes.heading,
			transform(node: MarkdocNode, config: MarkdocConfig) {
				const attributes = node.transformAttributes(config);
				const children = node.transformChildren(config);
				const id = slugify(extractText(children));
				return new Markdoc.Tag(`h${node.attributes.level}`, { ...attributes, id }, children);
			}
		}
	}
};

function plainText(source: string): string {
	return source
		.replace(/\{%[\s\S]*?%\}/g, '')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
		.replace(/[*_`>#]/g, '')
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
			posts.push(meta(entry.name, data));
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
		const transformed = Markdoc.transform(ast, markdocConfig);
		const html = Markdoc.renderers.html(transformed);
		const text = plainText(markdocSource);
		const wordCount = text.split(/\s+/).filter(Boolean).length;

		return {
			...meta(slug, data),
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
 * Pick related posts for internal linking: shared keywords first, then same tag,
 * then closeness in publish date.
 */
export async function getRelatedPosts(slug: string, limit = 3): Promise<PostMeta[]> {
	const all = (await getAllPosts()).filter((p) => !p.has_benchmarks);
	const current = all.find((p) => p.slug === slug);
	if (!current) return all.slice(0, limit);

	const words = (p: PostMeta) =>
		new Set(p.keywords.flatMap((k) => k.toLowerCase().split(/\s+/)).filter((w) => w.length > 3));
	const mine = words(current);
	const t0 = new Date(current.date).getTime();

	return all
		.filter((p) => p.slug !== slug)
		.map((p) => {
			let score = 0;
			for (const w of words(p)) if (mine.has(w)) score += 2;
			if (p.tag === current.tag) score += 1;
			const days = Math.abs(new Date(p.date).getTime() - t0) / 86_400_000;
			score -= Math.min(days, 365) / 365;
			return { p, score };
		})
		.sort((a, b) => b.score - a.score)
		.slice(0, limit)
		.map(({ p }) => p);
}
