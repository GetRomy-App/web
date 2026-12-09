<!--
	One <head> block per page: title, description, canonical, Open Graph, Twitter,
	article metadata and JSON-LD. Pages render this instead of hand-rolled tags so
	there is exactly one title/description/canonical per URL.
-->
<script lang="ts">
	import {
		SITE_NAME,
		TWITTER_HANDLE,
		DEFAULT_OG_IMAGE,
		DEFAULT_OG_IMAGE_WIDTH,
		DEFAULT_OG_IMAGE_HEIGHT,
		absoluteUrl,
		isoDate,
		jsonLd
	} from '$lib/seo';

	interface Props {
		title: string;
		description: string;
		/** Path (e.g. `/blog/slug`) or absolute URL. */
		path: string;
		keywords?: string[];
		type?: 'website' | 'article';
		image?: string;
		imageAlt?: string;
		imageWidth?: number;
		imageHeight?: number;
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		tags?: string[];
		noindex?: boolean;
		/** One or more schema.org objects. */
		schema?: unknown[];
	}

	let {
		title,
		description,
		path,
		keywords = [],
		type = 'website',
		image = DEFAULT_OG_IMAGE,
		imageAlt = 'Rōmy — AI donor intelligence for small nonprofits',
		imageWidth = DEFAULT_OG_IMAGE_WIDTH,
		imageHeight = DEFAULT_OG_IMAGE_HEIGHT,
		publishedTime,
		modifiedTime,
		section,
		tags = [],
		noindex = false,
		schema = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const imageUrl = $derived(absoluteUrl(image));
	const published = $derived(isoDate(publishedTime));
	const modified = $derived(isoDate(modifiedTime ?? publishedTime));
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

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:secure_url" content={imageUrl} />
	<meta property="og:image:width" content={String(imageWidth)} />
	<meta property="og:image:height" content={String(imageHeight)} />
	<meta property="og:image:alt" content={imageAlt} />

	{#if type === 'article'}
		{#if published}<meta property="article:published_time" content={published} />{/if}
		{#if modified}<meta property="article:modified_time" content={modified} />{/if}
		<meta property="article:author" content={SITE_NAME} />
		<meta property="article:publisher" content="https://getromy.app" />
		{#if section}<meta property="article:section" content={section} />{/if}
		{#each tags as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
	{/if}

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={TWITTER_HANDLE} />
	<meta name="twitter:creator" content={TWITTER_HANDLE} />
	<meta name="twitter:url" content={url} />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#each schema as block, i (i)}
		{@html jsonLd(block)}
	{/each}
</svelte:head>
