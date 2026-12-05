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

	// Internal links: same-tag posts first (nearest in time), then the newest of the rest.
	const others = (await getAllPosts()).filter((p) => !p.has_benchmarks && p.slug !== post.slug);
	const t = new Date(post.date).getTime();
	const byDistance = (a: { date: string }, b: { date: string }) =>
		Math.abs(new Date(a.date).getTime() - t) - Math.abs(new Date(b.date).getTime() - t);
	const sameTag = others.filter((p) => p.tag === post.tag).sort(byDistance);
	const otherTag = others.filter((p) => p.tag !== post.tag);
	const related = [...sameTag.slice(0, 2), ...otherTag.slice(0, 1), ...sameTag.slice(2)]
		.slice(0, 3)
		.map(({ slug, title, tag, date }) => ({ slug, title, tag, date }));

	return { post, related };
};
