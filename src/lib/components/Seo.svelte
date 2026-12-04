<script lang="ts">
	import {
		SITE_NAME,
		TWITTER_HANDLE,
		DEFAULT_OG_IMAGE,
		DEFAULT_OG_IMAGE_WIDTH,
		DEFAULT_OG_IMAGE_HEIGHT,
		DEFAULT_OG_IMAGE_ALT,
		absoluteUrl,
		metaDescription,
		jsonLd
	} from '$lib/seo';

	interface Props {
		/** Full <title> text (brand included). */
		title: string;
		description: string;
		/** Path (e.g. "/blog/foo") or absolute URL. */
		path: string;
		/** Optional social title (defaults to title). */
		socialTitle?: string;
		keywords?: string[];
		type?: 'website' | 'article';
		image?: string;
		imageAlt?: string;
		noindex?: boolean;
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		tags?: string[];
		/** One or more JSON-LD objects. */
		schema?: unknown[];
	}

	let {
		title,
		description,
		path,
		socialTitle,
		keywords = [],
		type = 'website',
		image = DEFAULT_OG_IMAGE,
		imageAlt = DEFAULT_OG_IMAGE_ALT,
		noindex = false,
		publishedTime,
		modifiedTime,
		section,
		tags = [],
		schema = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const desc = $derived(metaDescription(description));
	const ogTitle = $derived(socialTitle ?? title);
	const img = $derived(absoluteUrl(image));
	const isDefaultImage = $derived(img === DEFAULT_OG_IMAGE);
	const robots = $derived(
		noindex
			? 'noindex, follow'
			: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<meta name="robots" content={robots} />
	<meta name="googlebot" content={robots} />
	<meta name="bingbot" content={robots} />
	<link rel="canonical" href={url} />
	<link rel="alternate" hreflang="en-US" href={url} />
	<link rel="alternate" hreflang="x-default" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={ogTitle} />
	<meta property="og:description" content={desc} />
	<meta property="og:image" content={img} />
	<meta property="og:image:secure_url" content={img} />
	<meta property="og:image:alt" content={imageAlt} />
	{#if isDefaultImage}
		<meta property="og:image:type" content="image/jpeg" />
		<meta property="og:image:width" content={String(DEFAULT_OG_IMAGE_WIDTH)} />
		<meta property="og:image:height" content={String(DEFAULT_OG_IMAGE_HEIGHT)} />
	{/if}
	{#if type === 'article'}
		{#if publishedTime}<meta property="article:published_time" content={publishedTime} />{/if}
		{#if modifiedTime}<meta property="article:modified_time" content={modifiedTime} />{/if}
		{#if section}<meta property="article:section" content={section} />{/if}
		<meta property="article:publisher" content="https://x.com/RomyFindsMoney" />
		{#each tags as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
	{/if}

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={TWITTER_HANDLE} />
	<meta name="twitter:creator" content={TWITTER_HANDLE} />
	<meta name="twitter:url" content={url} />
	<meta name="twitter:title" content={ogTitle} />
	<meta name="twitter:description" content={desc} />
	<meta name="twitter:image" content={img} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#each schema as block, i (i)}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- serialized + escaped by jsonLd() -->
		{@html jsonLd(block)}
	{/each}
</svelte:head>
