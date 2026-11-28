import type { PageServerLoad } from './$types';
import { getPost, getAllPosts, type PostMeta } from '$lib/content';
import { error } from '@sveltejs/kit';

export const prerender = true;

export async function entries() {
	const posts = await getAllPosts();
	return posts.filter((p) => !p.has_benchmarks).map((p) => ({ slug: p.slug }));
}

/** Pick related posts: shared keywords first, then same tag, then recency. */
function related(post: PostMeta, all: PostMeta[], count = 3): PostMeta[] {
	const mine = new Set(post.keywords.map((k) => k.toLowerCase()));
	return all
		.filter((p) => p.slug !== post.slug && !p.has_benchmarks)
		.map((p) => ({
			p,
			score:
				p.keywords.filter((k) => mine.has(k.toLowerCase())).length * 2 +
				(p.tag === post.tag ? 1 : 0)
		}))
		.sort((a, b) => b.score - a.score || new Date(b.p.date).getTime() - new Date(a.p.date).getTime())
		.slice(0, count)
		.map(({ p }) => p);
}

export const load: PageServerLoad = async ({ params }) => {
	const [post, all] = await Promise.all([getPost(params.slug), getAllPosts()]);
	if (!post || post.has_benchmarks) throw error(404, 'Post not found');
	return {
		post,
		related: related(post, all).map(({ slug, title, description }) => ({ slug, title, description }))
	};
};
