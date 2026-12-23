import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import Markdoc from '@markdoc/markdoc';

/** Topic clusters: drive related-post links and the sections of /llms.txt. */
export const TOPICS: Record<string, string> = {
	ai: 'AI prospect research and donor intelligence',
	prospecting: 'Prospect research and wealth screening',
	'major-gifts': 'Major gifts',
	'planned-giving': 'Planned giving and bequests',
	stewardship: 'Donor stewardship',
	retention: 'Donor retention and recurring giving',
	'next-gen': 'Next-generation donors and wealth transfer',
	data: 'Donor data and signals',
	events: 'Events and site visits',
	board: 'Boards',
	career: 'Fundraising careers and teams'
};

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');

export interface PostMeta {
	slug: string;
	title: string;
	date: string;
	excerpt: string;
	tag: string;
	has_benchmarks: boolean;
	topic: string;
	/** Search-facing title and description. The on-page title and excerpt stay as written. */
	seo_title: string;
	seo_description: string;
	keywords: string[];
}

export interface Post extends PostMeta {
	content: string;
	word_count: number;
}

/** Trim to a length search engines will show in full, on a word boundary. */
function clip(text: string, max = 157): string {
	if (text.length <= max) return text;
	return `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;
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
		topic: data.topic ?? '',
		seo_title: data.seo_title || title,
		seo_description: data.seo_description || clip(excerpt),
		keywords: data.keywords ?? []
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
		// The page header already renders the title as the <h1>; drop the source's copy.
		const first = ast.children[0];
		if (first?.type === 'heading' && first.attributes.level === 1) ast.children.shift();
		const transformed = Markdoc.transform(ast);
		const html = Markdoc.renderers.html(transformed);

		return {
			...toMeta(slug, data),
			content: html,
			word_count: markdocSource.trim().split(/\s+/).length
		};
	} catch {
		return null;
	}
}

/** Same-topic posts, ranked by how many keyword terms they share with this one. */
export async function getRelatedPosts(post: PostMeta, limit = 3): Promise<PostMeta[]> {
	const terms = (p: PostMeta) => new Set(p.keywords.join(' ').toLowerCase().split(/[^a-z0-9]+/));
	const own = terms(post);
	const score = (p: PostMeta) =>
		(p.topic === post.topic ? 5 : 0) + [...terms(p)].filter((t) => own.has(t)).length;

	return (await getAllPosts())
		.filter((p) => p.slug !== post.slug)
		.map((p) => ({ p, s: score(p) }))
		.sort((a, b) => b.s - a.s)
		.slice(0, limit)
		.map(({ p }) => p);
}
