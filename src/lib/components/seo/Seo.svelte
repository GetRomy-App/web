<script lang="ts">
	import { absoluteUrl, jsonLdScript, OG_IMAGE, type JsonLd } from '$lib/seo';

	interface Props {
		title: string;
		description: string;
		/** Route path, e.g. "/blog". Becomes the canonical URL. */
		path: string;
		/** Headline for link previews, when it should differ from the search title. */
		socialTitle?: string;
		keywords?: string[];
		article?: { published: string; section: string };
		schemas?: JsonLd[];
	}

	let {
		title,
		description,
		path,
		socialTitle = title,
		keywords = [],
		article,
		schemas = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
</script>

<!-- Every page renders exactly one of these. Nothing page-specific belongs in +layout.svelte:
     Svelte de-duplicates <title> but not <meta> or <link>, so tags there appear twice. -->
<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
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
	<meta property="og:description" content={description} />
	<meta property="og:image" content={OG_IMAGE.url} />
	<meta property="og:image:width" content={String(OG_IMAGE.width)} />
	<meta property="og:image:height" content={String(OG_IMAGE.height)} />
	<meta property="og:image:alt" content={OG_IMAGE.alt} />
	{#if article}
		<meta property="article:published_time" content={article.published} />
		<meta property="article:section" content={article.section} />
		{#each keywords as keyword (keyword)}
			<meta property="article:tag" content={keyword} />
		{/each}
	{/if}

	<meta name="twitter:title" content={socialTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={OG_IMAGE.url} />
	<meta name="twitter:image:alt" content={OG_IMAGE.alt} />

	{#each schemas as schema, i (i)}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- escaped in jsonLdScript -->
		{@html jsonLdScript(schema)}
	{/each}
</svelte:head>
