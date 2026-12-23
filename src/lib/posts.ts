/** Research posts with benchmark charts live under /labs; everything else is on /blog. */
export function postPath(post: { slug: string; has_benchmarks: boolean }): string {
	return post.has_benchmarks ? `/labs/blog/${post.slug}` : `/blog/${post.slug}`;
}
