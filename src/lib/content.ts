import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import Markdoc from '@markdoc/markdoc';
import { snippet } from '$lib/seo';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');

export interface PostMeta {
	slug: string;
	title: string;
	date: string;
	excerpt: string;
	tag: string;
	has_benchmarks: boolean;
	/** Search-result title and description; not shown on the page itself. */
	seo_title: string;
	seo_description: string;
	keywords: string[];
}

export interface Post extends PostMeta {
	content: string;
	wordCount: number;
}

function toMeta(slug: string, data: Record<string, any>): PostMeta {
	const title = data.title ?? slug;
	const excerpt = data.excerpt ?? '';
	return {
		slug,
		title,
		date: data.date ?? '',
		excerpt,
		tag: data.tag ?? '',
		has_benchmarks: data.has_benchmarks ?? false,
		seo_title: data.seo_title || title,
		seo_description: data.seo_description || snippet(excerpt),
		keywords: Array.isArray(data.keywords) ? data.keywords : []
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
		const transformed = Markdoc.transform(ast);
		// The page template renders the title as its <h1>; the copy that opens each
		// post body was hidden with CSS, so drop it and keep one <h1> per page.
		const html = Markdoc.renderers
			.html(transformed)
			.replace(/^(<article>)?\s*<h1[^>]*>[\s\S]*?<\/h1>/, '$1');

		return {
			...toMeta(slug, data),
			content: html,
			wordCount: markdocSource.split(/\s+/).filter(Boolean).length
		};
	} catch {
		return null;
	}
}

const GENERIC_TERMS = new Set(
	'a an and are as at do does for from how in is it not of on or the to what when who why with your donor fundraising nonprofit major gift giving call say after ask'.split(
		' '
	)
);

/** Single words plus whole keyword phrases, so sharing "planned giving" beats sharing "planned". */
function terms(post: PostMeta): Set<string> {
	const singular = (word: string) => (word.length > 3 ? word.replace(/s$/, '') : word);
	const phrases = post.keywords.map((k) => k.toLowerCase().split(/[^a-z0-9]+/).map(singular));
	const words = phrases.flat().filter((w) => w && !GENERIC_TERMS.has(w));
	const pairs = phrases.flatMap((p) => p.slice(1).map((word, i) => `${p[i]} ${word}`));
	return new Set([...words, ...pairs]);
}

/** Posts sharing the most distinctive search terms with `slug`; rare terms count for more. */
export function relatedPosts(slug: string, posts: PostMeta[], limit = 3): PostMeta[] {
	const index = posts.map((post) => ({ post, terms: terms(post) }));
	const current = index.find((entry) => entry.post.slug === slug);
	if (!current) return [];

	const frequency = new Map<string, number>();
	for (const entry of index) {
		for (const term of entry.terms) frequency.set(term, (frequency.get(term) ?? 0) + 1);
	}

	return index
		.filter((entry) => entry !== current)
		.map((entry) => {
			let score = 0;
			for (const term of entry.terms) {
				if (current.terms.has(term)) score += Math.log(posts.length / frequency.get(term)!);
			}
			// Normalise so posts with long keyword lists don't win everywhere.
			return { post: entry.post, score: score / Math.sqrt(entry.terms.size) };
		})
		.sort((a, b) => b.score - a.score)
		.slice(0, limit)
		.map((entry) => entry.post);
}
