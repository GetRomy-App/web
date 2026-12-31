<script lang="ts">
	let { posts }: { posts: { title: string; path: string }[] } = $props();
</script>

{#if posts.length}
	<nav
		aria-label="Related posts"
		class="px-4 md:px-8 border-gray-alpha-100 max-w-3xl py-8 mx-auto border-t"
	>
		<h2 class="text-foreground mb-4 text-base font-medium tracking-tight">Related</h2>
		<ul class="gap-3 flex flex-col">
			{#each posts as post (post.path)}
				<li>
					<a
						href={post.path}
						class="text-gray-alpha-600 hover:text-foreground text-base no-underline transition-colors"
					>
						{post.title}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
