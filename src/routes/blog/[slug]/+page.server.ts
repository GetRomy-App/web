import type { PageServerLoad } from './$types';
import { getPost, getAllPosts, relatedPosts } from '$lib/content';
import { error } from '@sveltejs/kit';

export const prerender = true;

export async function entries() {
	const posts = await getAllPosts();
	return posts.filter((p) => !p.has_benchmarks).map((p) => ({ slug: p.slug }));
}

export const load: PageServerLoad = async ({ params }) => {
	const post = await getPost(params.slug);
	if (!post || post.has_benchmarks) throw error(404, 'Post not found');
	const related = relatedPosts(await getAllPosts(), post);
	// `text` is only for feeds — don't ship the whole body twice in the page payload.
	const { text: _text, ...rest } = post;
	return { post: rest, related };
};
