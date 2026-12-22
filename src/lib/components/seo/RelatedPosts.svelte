<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PostMeta } from '$lib/content';

	let { posts }: { posts: PostMeta[] } = $props();
</script>

{#if posts.length}
	<nav
		aria-label="Related posts"
		class="px-4 md:px-8 py-8 border-gray-alpha-100 border-t max-w-3xl mx-auto"
	>
		<h2 class="text-foreground text-lg font-medium tracking-tight mb-4">Related reading</h2>
		<ul class="flex flex-col gap-3">
			{#each posts as post (post.slug)}
				<li>
					<a
						href={resolve('/blog/[slug]', { slug: post.slug })}
						class="text-gray-alpha-600 hover:text-foreground text-base transition-colors"
					>
						{post.title}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
