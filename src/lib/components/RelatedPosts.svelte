<script lang="ts">
	import { postPath } from '$lib/posts';

	let { posts }: { posts: { slug: string; title: string; has_benchmarks: boolean }[] } = $props();
</script>

{#if posts.length}
	<nav
		aria-label="Related posts"
		class="border-gray-alpha-100 max-w-3xl px-4 py-8 md:px-8 mx-auto border-t"
	>
		<p class="text-gray-alpha-400 mb-4 text-sm font-medium">Related</p>
		<ul class="gap-3 flex flex-col">
			{#each posts as post (post.slug)}
				<li>
					<a
						href={postPath(post)}
						class="text-foreground text-lg font-medium tracking-tight hover:text-blue-700 no-underline transition-colors"
					>
						{post.title}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
