<script lang="ts">
	import type { PostMeta } from '$lib/content';
	import { postPath } from '$lib/seo';

	let { posts }: { posts: PostMeta[] } = $props();
</script>

{#if posts.length}
	<nav
		aria-labelledby="related-posts"
		class="px-4 md:px-8 py-10 border-gray-alpha-100 max-w-3xl mx-auto border-t"
	>
		<h2 id="related-posts" class="text-foreground text-xl font-medium tracking-tight mb-4">
			Related reading
		</h2>
		<ul class="gap-3 flex flex-col">
			{#each posts as post (post.slug)}
				<li>
					<a
						href={postPath(post)}
						class="text-gray-alpha-600 hover:text-blue-700 text-base font-medium no-underline transition-colors"
					>
						{post.title}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
