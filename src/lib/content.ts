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
	/** Search-facing title; falls back to `title`. */
	seo_title: string;
	/** Search-facing description (~155 chars); falls back to `excerpt`. */
	seo_description: string;
	keywords: string[];
}

export interface Post extends PostMeta {
	content: string;
	word_count: number;
}

function toMeta(slug: string, data: matter.GrayMatterFile<string>['data']): PostMeta {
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
		seo_description: data.seo_description || truncate(excerpt, 155),
		keywords: data.keywords ?? []
	};
}

/** Cut at a word boundary so posts without a seo_description still get a usable snippet. */
function truncate(text: string, max: number): string {
	if (text.length <= max) return text;
	return text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[\s,;:—–-]+$/, '') + '…';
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
		// Posts open with their title as an H1, which the page header already renders.
		const [first] = ast.children;
		if (first?.type === 'heading' && first.attributes.level === 1) ast.children.shift();
		const transformed = Markdoc.transform(ast);
		const html = Markdoc.renderers.html(transformed);

		return {
			...toMeta(slug, data),
			word_count: markdocSource.split(/\s+/).filter(Boolean).length,
			content: html
		};
	} catch {
		return null;
	}
}

const STOPWORDS = new Set(
	'a an and are as at be before by can does for from how in is it its of on or the their them to what when where who why with you your donor donors gift gifts giving fundraising nonprofit'.split(
		' '
	)
);

function terms(post: PostMeta): Set<string> {
	const text = [post.seo_title, ...post.keywords].join(' ').toLowerCase();
	return new Set(text.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1 && !STOPWORDS.has(w)));
}

/** Topically closest posts, weighting shared terms by how rare they are across the archive. */
export async function getRelatedPosts(post: PostMeta, limit = 4): Promise<PostMeta[]> {
	const all = await getAllPosts();
	const termSets = new Map(all.map((p) => [p.slug, terms(p)]));
	const frequency = new Map<string, number>();
	for (const set of termSets.values()) {
		for (const term of set) frequency.set(term, (frequency.get(term) ?? 0) + 1);
	}

	const own = terms(post);
	const score = (candidate: PostMeta) => {
		let total = 0;
		for (const term of termSets.get(candidate.slug) ?? []) {
			if (own.has(term)) total += Math.log(all.length / (frequency.get(term) ?? 1));
		}
		return total;
	};

	return all
		.filter((p) => p.slug !== post.slug)
		.map((p) => ({ p, s: score(p) }))
		.sort((a, b) => b.s - a.s)
		.slice(0, limit)
		.map(({ p }) => p);
}
