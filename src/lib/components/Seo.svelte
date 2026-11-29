<script lang="ts">
	import {
		DEFAULT_DESCRIPTION,
		DEFAULT_OG_IMAGE,
		DEFAULT_TITLE,
		SITE_NAME,
		TWITTER_HANDLE,
		absoluteUrl,
		graph,
		jsonLd,
		metaDescription,
		organizationSchema,
		websiteSchema
	} from '$lib/seo';

	interface Article {
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		tags?: string[];
		author?: string;
	}

	interface Props {
		title?: string;
		description?: string;
		/** Path (e.g. `/blog/foo`) or absolute URL. */
		path: string;
		keywords?: string;
		type?: 'website' | 'article';
		image?: { url: string; width?: number; height?: number; alt?: string };
		article?: Article;
		noindex?: boolean;
		/** Extra JSON-LD nodes for this page (merged into one @graph with Organization + WebSite). */
		schema?: object[];
	}

	let {
		title = DEFAULT_TITLE,
		description = DEFAULT_DESCRIPTION,
		path,
		keywords,
		type = 'website',
		image = DEFAULT_OG_IMAGE,
		article,
		noindex = false,
		schema = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const desc = $derived(metaDescription(description));
	const img = $derived({ ...image, url: absoluteUrl(image.url) });
	const ld = $derived(jsonLd(graph(organizationSchema, websiteSchema, ...schema)));
	const robots = $derived(
		noindex
			? 'noindex, follow'
			: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	{#if keywords}
		<meta name="keywords" content={keywords} />
	{/if}
	<meta name="robots" content={robots} />
	<meta name="googlebot" content={robots} />
	<link rel="canonical" href={url} />
	<link rel="alternate" hreflang="en" href={url} />
	<link rel="alternate" hreflang="x-default" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:image" content={img.url} />
	<meta property="og:image:secure_url" content={img.url} />
	{#if img.width}<meta property="og:image:width" content={String(img.width)} />{/if}
	{#if img.height}<meta property="og:image:height" content={String(img.height)} />{/if}
	{#if img.alt}<meta property="og:image:alt" content={img.alt} />{/if}

	{#if article}
		{#if article.publishedTime}
			<meta property="article:published_time" content={article.publishedTime} />
		{/if}
		{#if article.modifiedTime}
			<meta property="article:modified_time" content={article.modifiedTime} />
		{/if}
		{#if article.section}
			<meta property="article:section" content={article.section} />
		{/if}
		{#if article.author}
			<meta property="article:author" content={article.author} />
		{/if}
		{#each article.tags ?? [] as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
	{/if}

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={TWITTER_HANDLE} />
	<meta name="twitter:creator" content={TWITTER_HANDLE} />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={desc} />
	<meta name="twitter:image" content={img.url} />
	{#if img.alt}<meta name="twitter:image:alt" content={img.alt} />{/if}

	<!-- eslint-disable-next-line svelte/no-at-html-tags -- static, escaped JSON-LD -->
	{@html ld}
</svelte:head>
