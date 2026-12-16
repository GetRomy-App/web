import type { PageServerLoad } from './$types';
import { getPost, getAllPosts } from '$lib/content';
import { error } from '@sveltejs/kit';

export const prerender = true;

export async function entries() {
	const posts = await getAllPosts();
	return posts.filter((p) => !p.has_benchmarks).map((p) => ({ slug: p.slug }));
}

export const load: PageServerLoad = async ({ params }) => {
	const post = await getPost(params.slug);
	if (!post || post.has_benchmarks) throw error(404, 'Post not found');

	// Related reading: rank other blog posts by shared target keywords, then same tag,
	// then recency. Strengthens internal linking across the archive.
	const all = (await getAllPosts()).filter((p) => !p.has_benchmarks && p.slug !== post.slug);
	const mine = new Set(post.keywords.map((k) => k.toLowerCase()));
	const related = all
		.map((p, index) => ({
			p,
			index,
			score:
				p.keywords.filter((k) => mine.has(k.toLowerCase())).length * 2 +
				(p.tag === post.tag ? 1 : 0)
		}))
		.sort((a, b) => b.score - a.score || a.index - b.index)
		.slice(0, 3)
		.map(({ p }) => ({ slug: p.slug, title: p.title, tag: p.tag, date: p.date }));

	return { post, related };
};
