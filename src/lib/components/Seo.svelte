<script lang="ts">
	import {
		SITE_NAME,
		TWITTER,
		DEFAULT_OG_IMAGE,
		OG_IMAGE_WIDTH,
		OG_IMAGE_HEIGHT,
		CORE_KEYWORDS,
		absoluteUrl,
		jsonLdScript
	} from '$lib/seo';

	interface Props {
		/** Full <title>, brand included. */
		title: string;
		description: string;
		/** Site-relative path, e.g. "/blog/the-ninth-card". */
		path: string;
		/** Optional shorter title for social cards (defaults to `title`). */
		socialTitle?: string;
		keywords?: string[];
		type?: 'website' | 'article';
		image?: string;
		imageAlt?: string;
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		tags?: string[];
		noindex?: boolean;
		jsonLd?: unknown[];
	}

	let {
		title,
		description,
		path,
		socialTitle,
		keywords = CORE_KEYWORDS,
		type = 'website',
		image = DEFAULT_OG_IMAGE,
		imageAlt = `${SITE_NAME}: donor intelligence and prospect research for small nonprofits`,
		publishedTime,
		modifiedTime,
		section,
		tags = [],
		noindex = false,
		jsonLd = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const img = $derived(absoluteUrl(image));
	const shareTitle = $derived(socialTitle ?? title);
	const robots = $derived(
		noindex
			? 'noindex, follow'
			: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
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
	<meta property="og:title" content={shareTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={img} />
	<meta property="og:image:secure_url" content={img} />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content={String(OG_IMAGE_WIDTH)} />
	<meta property="og:image:height" content={String(OG_IMAGE_HEIGHT)} />
	<meta property="og:image:alt" content={imageAlt} />
	{#if type === 'article'}
		{#if publishedTime}<meta property="article:published_time" content={publishedTime} />{/if}
		{#if modifiedTime}<meta property="article:modified_time" content={modifiedTime} />{/if}
		<meta property="article:author" content={SITE_NAME} />
		{#if section}<meta property="article:section" content={section} />{/if}
		{#each tags as tag (tag)}<meta property="article:tag" content={tag} />{/each}
	{/if}

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={TWITTER} />
	<meta name="twitter:creator" content={TWITTER} />
	<meta name="twitter:title" content={shareTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={img} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#each jsonLd as block, i (i)}
		{@html jsonLdScript(block)}
	{/each}
</svelte:head>
