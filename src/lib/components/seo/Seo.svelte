<script lang="ts">
	import { OG_IMAGE, absoluteUrl, jsonLdScript } from '$lib/seo';

	/**
	 * Every page renders exactly one of these. Svelte only de-duplicates <title>, so page-level
	 * meta tags must never also be set in +layout.svelte.
	 */
	interface Props {
		title: string;
		description: string;
		/** Route path, e.g. "/blog" — becomes the canonical URL. */
		path: string;
		keywords?: string;
		/** Title for social cards, when it should differ from the search title. */
		socialTitle?: string;
		article?: { published: string; section: string };
		schema?: unknown[];
	}

	let {
		title,
		description,
		path,
		keywords,
		socialTitle = title,
		article,
		schema = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if keywords}
		<meta name="keywords" content={keywords} />
	{/if}
	<meta
		name="robots"
		content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
	/>
	<link rel="canonical" href={url} />

	<meta property="og:type" content={article ? 'article' : 'website'} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={socialTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={OG_IMAGE} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Rōmy — Donor intelligence, reimagined." />
	{#if article}
		<meta property="article:published_time" content={article.published} />
		<meta property="article:section" content={article.section} />
	{/if}

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={socialTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={OG_IMAGE} />

	{#each schema as item, i (i)}
		{@html jsonLdScript(item)}
	{/each}
</svelte:head>
