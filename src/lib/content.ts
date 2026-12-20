import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import Markdoc, { type Config as MarkdocConfig, type Node as MarkdocNode } from '@markdoc/markdoc';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');

export interface PostMeta {
	slug: string;
	title: string;
	date: string;
	excerpt: string;
	tag: string;
	has_benchmarks: boolean;
}

export interface Post extends PostMeta {
	content: string;
	/** Raw Markdoc body (frontmatter stripped) — used for llms-full.txt. */
	source: string;
	wordCount: number;
	readingMinutes: number;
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

/**
 * Headings get stable `id`s (deep links / AI-answer citations to a section).
 * The post template renders the title as the page's only <h1>, so an in-body
 * `# Title` heading is dropped here instead of being hidden with CSS — one H1
 * per page, and no hidden duplicate text.
 */
function markdocConfig(): MarkdocConfig {
	const used = new Map<string, number>();
	return {
		nodes: {
			heading: {
				...Markdoc.nodes.heading,
				transform(node: MarkdocNode, config: MarkdocConfig) {
					const attributes = node.transformAttributes(config);
					const children = node.transformChildren(config);
					const level = node.attributes.level as number;
					if (level === 1) return null;
					const base = slugify(extractText(children)) || 'section';
					const n = used.get(base) ?? 0;
					used.set(base, n + 1);
					const id = n ? `${base}-${n}` : base;
					return new Markdoc.Tag(`h${level}`, { ...attributes, id }, children);
				}
			}
		}
	};
}

function countWords(markdown: string): number {
	return markdown
		.replace(/\{%[\s\S]*?%\}/g, ' ')
		.replace(/[#>*_`|[\]()-]/g, ' ')
		.split(/\s+/)
		.filter(Boolean).length;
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
				has_benchmarks: data.has_benchmarks ?? false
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
		const transformed = Markdoc.transform(ast, markdocConfig());
		const html = Markdoc.renderers.html(transformed);
		const wordCount = countWords(markdocSource);

		return {
			slug,
			title: data.title ?? slug,
			date: data.date ?? '',
			excerpt: data.excerpt ?? '',
			tag: data.tag ?? '',
			has_benchmarks: data.has_benchmarks ?? false,
			content: html,
			source: markdocSource.trim(),
			wordCount,
			readingMinutes: Math.max(1, Math.round(wordCount / 230))
		};
	} catch {
		return null;
	}
}
