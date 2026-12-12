import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import Markdoc, { type Config, type Node } from '@markdoc/markdoc';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');

export interface PostMeta {
	slug: string;
	title: string;
	date: string;
	excerpt: string;
	tag: string;
	has_benchmarks: boolean;
	/** Optional SEO overrides (frontmatter). Never shown on the page itself. */
	seo_title: string;
	seo_description: string;
	keywords: string[];
}

export interface Post extends PostMeta {
	content: string;
	/** Raw Markdoc source — used for llms-full.txt and word counts. */
	source: string;
	wordCount: number;
	/** h2 headings, for schema/TOC-style use. */
	headings: { id: string; text: string }[];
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

function toKeywords(value: unknown): string[] {
	if (Array.isArray(value)) return value.map(String).map((k) => k.trim()).filter(Boolean);
	if (typeof value === 'string')
		return value
			.split(',')
			.map((k) => k.trim())
			.filter(Boolean);
	return [];
}

function metaFrom(slug: string, data: Record<string, unknown>): PostMeta {
	return {
		slug,
		title: (data.title as string) ?? slug,
		date: (data.date as string) ?? '',
		excerpt: (data.excerpt as string) ?? '',
		tag: (data.tag as string) ?? '',
		has_benchmarks: (data.has_benchmarks as boolean) ?? false,
		seo_title: (data.seo_title as string) ?? '',
		seo_description: (data.seo_description as string) ?? '',
		keywords: toKeywords(data.keywords)
	};
}

/** Give every heading a stable id so sections are linkable (#anchor) by search + AI engines. */
function buildConfig(headings: { id: string; text: string }[]): Config {
	const seen = new Map<string, number>();
	return {
		nodes: {
			heading: {
				...Markdoc.nodes.heading,
				transform(node: Node, config: Config) {
					const attributes = node.transformAttributes(config);
					const children = node.transformChildren(config);
					const text = extractText(children);
					let id = slugify(text) || 'section';
					const n = seen.get(id) ?? 0;
					seen.set(id, n + 1);
					if (n) id = `${id}-${n}`;
					if (node.attributes.level === 2) headings.push({ id, text });
					return new Markdoc.Tag(`h${node.attributes.level}`, { ...attributes, id }, children);
				}
			}
		}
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
			posts.push(metaFrom(entry.name, data));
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

		const headings: { id: string; text: string }[] = [];
		const ast = Markdoc.parse(markdocSource);
		const transformed = Markdoc.transform(ast, buildConfig(headings));
		const html = Markdoc.renderers.html(transformed);
		const wordCount = markdocSource.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;

		return {
			...metaFrom(slug, data),
			content: html,
			source: markdocSource.trim(),
			wordCount,
			headings
		};
	} catch {
		return null;
	}
}
