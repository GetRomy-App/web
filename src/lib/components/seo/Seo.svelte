<script lang="ts">
	import { SITE_NAME, TWITTER_HANDLE, OG_IMAGE, absoluteUrl, pageTitle, jsonLd } from '$lib/seo';

	interface Props {
		/** Page title without the brand suffix (added automatically unless already present). */
		title: string;
		description: string;
		/** Path of the canonical URL, e.g. "/blog/forty-two-jars". */
		path: string;
		type?: 'website' | 'article';
		keywords?: string[];
		image?: { url: string; width?: number; height?: number; alt?: string };
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		tags?: string[];
		/** Extra JSON-LD nodes, emitted as one @graph. */
		schema?: Record<string, unknown>[];
		robots?: string;
		rawTitle?: boolean;
	}

	let {
		title,
		description,
		path,
		type = 'website',
		keywords = [],
		image = OG_IMAGE,
		publishedTime,
		modifiedTime,
		section,
		tags = [],
		schema = [],
		robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
		rawTitle = false
	}: Props = $props();

	const fullTitle = $derived(rawTitle ? title : pageTitle(title));
	const url = $derived(absoluteUrl(path));
	const graph = $derived(
		schema.length ? jsonLd({ '@context': 'https://schema.org', '@graph': schema }) : ''
	);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<meta name="robots" content={robots} />
	<meta name="googlebot" content={robots} />
	<link rel="canonical" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={image.url} />
	<meta property="og:image:secure_url" content={image.url} />
	{#if image.width}<meta property="og:image:width" content={String(image.width)} />{/if}
	{#if image.height}<meta property="og:image:height" content={String(image.height)} />{/if}
	{#if image.alt}<meta property="og:image:alt" content={image.alt} />{/if}
	{#if type === 'article'}
		{#if publishedTime}<meta property="article:published_time" content={publishedTime} />{/if}
		{#if modifiedTime}<meta property="article:modified_time" content={modifiedTime} />{/if}
		<meta property="article:author" content={SITE_NAME} />
		{#if section}<meta property="article:section" content={section} />{/if}
		{#each tags as tag}<meta property="article:tag" content={tag} />{/each}
	{/if}

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={TWITTER_HANDLE} />
	<meta name="twitter:creator" content={TWITTER_HANDLE} />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image.url} />
	{#if image.alt}<meta name="twitter:image:alt" content={image.alt} />{/if}

	{#if graph}
		{@html graph}
	{/if}
</svelte:head>
