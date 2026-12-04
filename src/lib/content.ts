import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import Markdoc from '@markdoc/markdoc';
import type { Node as MarkdocNode } from '@markdoc/markdoc';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');

export interface PostMeta {
	slug: string;
	title: string;
	date: string;
	excerpt: string;
	tag: string;
	has_benchmarks: boolean;
	/** Optional search-optimised <title> (without brand suffix). */
	seo_title: string;
	/** Optional ≤155-char meta description; falls back to the excerpt. */
	seo_description: string;
	keywords: string[];
	/** Last-modified date (frontmatter `updated`, else `date`). */
	updated: string;
}

export interface Post extends PostMeta {
	content: string;
	wordCount: number;
	readingMinutes: number;
	/** h2 headings, for TOC-aware structured data. */
	headings: { id: string; text: string }[];
}

function toMeta(slug: string, data: Record<string, unknown>): PostMeta {
	const str = (v: unknown) =>
		typeof v === 'string' ? v : v instanceof Date ? v.toISOString() : '';
	return {
		slug,
		title: str(data.title) || slug,
		date: str(data.date),
		excerpt: str(data.excerpt),
		tag: str(data.tag),
		has_benchmarks: Boolean(data.has_benchmarks),
		seo_title: str(data.seo_title),
		seo_description: str(data.seo_description),
		keywords: Array.isArray(data.keywords) ? data.keywords.map(String).filter(Boolean) : [],
		updated: str(data.updated) || str(data.date)
	};
}

function slugify(text: string): string {
	return text
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-');
}

function inlineText(node: MarkdocNode): string {
	let out = '';
	for (const child of node.walk()) {
		if (child.type === 'text' && typeof child.attributes.content === 'string') {
			out += child.attributes.content;
		}
	}
	return out.trim();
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

		// The page template renders the title as the one visible <h1>; drop the
		// duplicate leading "# Title" from the body (it was already hidden via CSS)
		// so each page has exactly one h1.
		const first = ast.children[0];
		if (first?.type === 'heading' && first.attributes.level === 1) {
			ast.children.shift();
		}

		// Stable ids on h2/h3 so sections are linkable (jump links in search
		// results, deep links from AI answer engines).
		const headings: { id: string; text: string }[] = [];
		const used = new Set<string>();
		for (const node of ast.walk()) {
			if (node.type !== 'heading' || node.attributes.id) continue;
			const level = node.attributes.level as number;
			if (level !== 2 && level !== 3) continue;
			const text = inlineText(node);
			let id = slugify(text) || 'section';
			let n = 2;
			while (used.has(id)) id = `${slugify(text)}-${n++}`;
			used.add(id);
			node.attributes.id = id;
			if (level === 2) headings.push({ id, text });
		}

		const transformed = Markdoc.transform(ast);
		const html = Markdoc.renderers.html(transformed);

		const wordCount = markdocSource
			.replace(/\{%[^%]*%\}/g, ' ')
			.replace(/[#*_>`\[\]()|-]/g, ' ')
			.split(/\s+/)
			.filter(Boolean).length;

		return {
			...toMeta(slug, data),
			content: html,
			wordCount,
			readingMinutes: Math.max(1, Math.round(wordCount / 230)),
			headings
		};
	} catch {
		return null;
	}
}
