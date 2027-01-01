<script lang="ts">
	let { posts }: { posts: { slug: string; title: string }[] } = $props();
</script>

<!-- Full page loads: the post page splits its h1 into animated lines once on mount, so a client-side
     post-to-post navigation would leave the previous title on screen. -->
{#if posts.length}
	<nav
		data-sveltekit-reload
		aria-labelledby="related-posts"
		class="px-4 md:px-8 border-gray-alpha-100 max-w-3xl py-8 mx-auto border-t"
	>
		<h2 id="related-posts" class="text-foreground mb-4 text-lg font-medium tracking-tight">
			Related reading
		</h2>
		<ul class="gap-3 flex flex-col">
			{#each posts as post (post.slug)}
				<li>
					<a
						href="/blog/{post.slug}"
						class="text-gray-alpha-600 hover:text-foreground text-base no-underline transition-colors"
					>
						{post.title}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
