import type { PageServerLoad } from './$types';
import { getPost, getAllPosts } from '$lib/content';
import { error } from '@sveltejs/kit';

export const prerender = true;

export async function entries() {
	const posts = await getAllPosts();
	return posts.filter((p) => !p.has_benchmarks).map((p) => ({ slug: p.slug }));
}

export const load: PageServerLoad = async ({ params }) => {
	const [post, all] = await Promise.all([getPost(params.slug), getAllPosts()]);
	if (!post || post.has_benchmarks) throw error(404, 'Post not found');

	// Internal links: three nearby posts, same tag first. Helps crawlers reach
	// every article and gives readers somewhere to go next.
	const others = all.filter((p) => !p.has_benchmarks && p.slug !== post.slug);
	const t = new Date(post.date).getTime();
	const near = (p: (typeof others)[number]) => Math.abs(new Date(p.date).getTime() - t);
	const related = [
		...others.filter((p) => p.tag === post.tag).sort((a, b) => near(a) - near(b)),
		...others.filter((p) => p.tag !== post.tag).sort((a, b) => near(a) - near(b))
	]
		.slice(0, 3)
		.map(({ slug, title, excerpt, date, tag }) => ({ slug, title, excerpt, date, tag }));

	return { post, related };
};
