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

	// Internal linking: surface three related posts (same tag first, then the
	// nearest by date) so every article links onward and no post is orphaned.
	const others = (await getAllPosts()).filter((p) => !p.has_benchmarks && p.slug !== post.slug);
	const t = new Date(post.date).getTime();
	const byDistance = (a: { date: string }, b: { date: string }) =>
		Math.abs(new Date(a.date).getTime() - t) - Math.abs(new Date(b.date).getTime() - t);
	const related = [
		...others.filter((p) => p.tag === post.tag).sort(byDistance),
		...others.filter((p) => p.tag !== post.tag).sort(byDistance)
	]
		.slice(0, 3)
		.map(({ slug, title, tag, date }) => ({ slug, title, tag, date }));

	return { post, related };
};
