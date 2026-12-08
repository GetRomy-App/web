import type { PageServerLoad } from './$types';
import { getPost, getAllPosts } from '$lib/content';
import { wordCount } from '$lib/seo';
import { error } from '@sveltejs/kit';

export const prerender = true;

export async function entries() {
	const posts = await getAllPosts();
	return posts.filter((p) => !p.has_benchmarks).map((p) => ({ slug: p.slug }));
}

export const load: PageServerLoad = async ({ params }) => {
	const post = await getPost(params.slug);
	if (!post || post.has_benchmarks) throw error(404, 'Post not found');

	// Internal links: same-tag posts first (newest first), then the newest others.
	const others = (await getAllPosts()).filter((p) => !p.has_benchmarks && p.slug !== post.slug);
	const related = [
		...others.filter((p) => p.tag === post.tag),
		...others.filter((p) => p.tag !== post.tag)
	].slice(0, 3);

	return { post, words: wordCount(post.content), related };
};
