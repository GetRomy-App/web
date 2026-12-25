import type { Dirent } from 'fs';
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
	/** Search metadata. Never shown on the page; falls back to title and excerpt. */
	seo_title: string;
	seo_description: string;
	keywords: string[];
}

export interface Post extends PostMeta {
	content: string;
}

/** Cut to search-snippet length on a word boundary. */
function snippet(text: string, max = 155): string {
	const plain = text.replace(/\*/g, '').trim();
	if (plain.length <= max) return plain;
	return `${plain.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

function seoFields(data: Record<string, any>, slug: string) {
	return {
		seo_title: data.seo_title || data.title || slug,
		seo_description: data.seo_description || snippet(data.excerpt ?? ''),
		keywords: Array.isArray(data.keywords) ? data.keywords : []
	};
}

export async function getAllPosts(): Promise<PostMeta[]> {
	let entries: Dirent[];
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
				...seoFields(data, entry.name)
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
		// The page header already renders the title as its h1; drop the body's hidden duplicate.
		const html = Markdoc.renderers
			.html(transformed)
			.replace(/^<article><h1>[\s\S]*?<\/h1>/, '<article>');

		return {
			slug,
			title: data.title ?? slug,
			date: data.date ?? '',
			excerpt: data.excerpt ?? '',
			tag: data.tag ?? '',
			has_benchmarks: data.has_benchmarks ?? false,
			...seoFields(data, slug),
			content: html
		};
	} catch {
		return null;
	}
}
