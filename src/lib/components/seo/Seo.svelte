<script lang="ts">
	import { OG_IMAGE, absoluteUrl, jsonLdScript } from '$lib/seo';

	interface Props {
		/** Full contents of the title tag. */
		title: string;
		description?: string;
		/** Route path, e.g. "/blog". Drives the canonical and og:url. */
		path: string;
		/** Title for social cards; defaults to the title tag. */
		socialTitle?: string;
		keywords?: string[];
		article?: { publishedTime: string; section: string };
		jsonLd?: Record<string, unknown>[];
	}

	let {
		title,
		description = '',
		path,
		socialTitle = title,
		keywords = [],
		article,
		jsonLd = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
</script>

<svelte:head>
	<title>{title}</title>
	{#if description}
		<meta name="description" content={description} />
	{/if}
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<meta
		name="robots"
		content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
	/>
	<link rel="canonical" href={url} />

	<meta property="og:type" content={article ? 'article' : 'website'} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={socialTitle} />
	{#if description}
		<meta property="og:description" content={description} />
	{/if}
	<meta property="og:image" content={OG_IMAGE.url} />
	<meta property="og:image:width" content={String(OG_IMAGE.width)} />
	<meta property="og:image:height" content={String(OG_IMAGE.height)} />
	<meta property="og:image:alt" content={OG_IMAGE.alt} />
	{#if article}
		<meta property="article:published_time" content={article.publishedTime} />
		<meta property="article:section" content={article.section} />
		{#each keywords as keyword (keyword)}
			<meta property="article:tag" content={keyword} />
		{/each}
	{/if}

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={socialTitle} />
	{#if description}
		<meta name="twitter:description" content={description} />
	{/if}
	<meta name="twitter:image" content={OG_IMAGE.url} />
	<meta name="twitter:image:alt" content={OG_IMAGE.alt} />

	{#each jsonLd as schema, i (i)}
		{@html jsonLdScript(schema)}
	{/each}
</svelte:head>
