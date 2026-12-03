<script lang="ts">
	import {
		BRAND_SUFFIX,
		DEFAULT_OG_IMAGE,
		SITE_NAME,
		TWITTER_HANDLE,
		absoluteUrl,
		jsonLdScript,
		toIsoDate
	} from '$lib/seo';

	interface Props {
		/** Page title without the brand suffix. */
		title: string;
		/** Set false when the title already carries the brand. */
		brand?: boolean;
		description: string;
		/** Site-relative canonical path, e.g. "/blog/forty-two-jars". */
		path: string;
		type?: 'website' | 'article';
		keywords?: string[];
		image?: { url: string; width?: number; height?: number; alt?: string };
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		tags?: string[];
		noindex?: boolean;
		/** One or more JSON-LD objects rendered as separate script tags. */
		jsonLd?: object[];
	}

	let {
		title,
		brand = true,
		description,
		path,
		type = 'website',
		keywords = [],
		image = DEFAULT_OG_IMAGE,
		publishedTime,
		modifiedTime,
		section,
		tags = [],
		noindex = false,
		jsonLd = []
	}: Props = $props();

	const fullTitle = $derived(brand ? `${title}${BRAND_SUFFIX}` : title);
	const url = $derived(absoluteUrl(path));
	const imageUrl = $derived(absoluteUrl(image.url));
	const published = $derived(toIsoDate(publishedTime));
	const modified = $derived(toIsoDate(modifiedTime ?? publishedTime));
	const robots = $derived(
		noindex
			? 'noindex, follow'
			: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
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
	<link rel="alternate" hreflang="en-US" href={url} />
	<link rel="alternate" hreflang="x-default" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:secure_url" content={imageUrl} />
	{#if image.width}<meta property="og:image:width" content={String(image.width)} />{/if}
	{#if image.height}<meta property="og:image:height" content={String(image.height)} />{/if}
	{#if image.alt}<meta property="og:image:alt" content={image.alt} />{/if}

	{#if type === 'article'}
		{#if published}<meta property="article:published_time" content={published} />{/if}
		{#if modified}<meta property="article:modified_time" content={modified} />{/if}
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
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
	{#if image.alt}<meta name="twitter:image:alt" content={image.alt} />{/if}

	{#each jsonLd as data, i (i)}
		{@html jsonLdScript(data)}
	{/each}
</svelte:head>
