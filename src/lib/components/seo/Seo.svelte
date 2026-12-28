<script lang="ts">
	import {
		OG_IMAGE,
		SITE_NAME,
		absoluteUrl,
		jsonLdScript,
		organizationSchema,
		websiteSchema
	} from '$lib/seo';

	interface Props {
		/** Full contents of the <title> tag. */
		title: string;
		description?: string;
		/** Root-relative path of this page, e.g. "/blog". */
		path: string;
		keywords?: string[];
		/** Social card title; defaults to `title`. */
		ogTitle?: string;
		article?: { published: string; section: string };
		/** Page-specific schema.org nodes, added to the site-wide graph. */
		schema?: object[];
	}

	let {
		title,
		description = '',
		path,
		keywords = [],
		ogTitle,
		article,
		schema = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const socialTitle = $derived(ogTitle ?? title);
	const graph = $derived({
		'@context': 'https://schema.org',
		'@graph': [organizationSchema, websiteSchema, ...schema]
	});
</script>

<!--
	Every page renders exactly one of these. Svelte does not de-duplicate <meta>
	or <link> tags, so page-level SEO tags must never go in +layout.svelte.
-->
<svelte:head>
	<title>{title}</title>
	{#if description}
		<meta name="description" content={description} />
	{/if}
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<link rel="canonical" href={url} />

	<meta property="og:type" content={article ? 'article' : 'website'} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={socialTitle} />
	{#if description}
		<meta property="og:description" content={description} />
	{/if}
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content={OG_IMAGE.url} />
	<meta property="og:image:width" content={String(OG_IMAGE.width)} />
	<meta property="og:image:height" content={String(OG_IMAGE.height)} />
	<meta property="og:image:alt" content={OG_IMAGE.alt} />
	{#if article}
		<meta property="article:published_time" content={article.published} />
		<meta property="article:section" content={article.section} />
		{#each keywords as keyword}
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

	{@html jsonLdScript(graph)}
</svelte:head>
