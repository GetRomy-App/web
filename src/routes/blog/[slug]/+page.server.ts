import type { PageServerLoad } from './$types';
import { getPost, getAllPosts, getRelatedPosts } from '$lib/content';
import { error } from '@sveltejs/kit';

export const prerender = true;

export async function entries() {
	const posts = await getAllPosts();
	return posts.filter((p) => !p.has_benchmarks).map((p) => ({ slug: p.slug }));
}

export const load: PageServerLoad = async ({ params }) => {
	const post = await getPost(params.slug);
	if (!post || post.has_benchmarks) throw error(404, 'Post not found');
	const related = await getRelatedPosts(params.slug, 3);
	// `text` is only needed for llms-full.txt; don't ship it to the client.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const { text, ...rest } = post;
	return { post: rest, related };
};
