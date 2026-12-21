<script lang="ts">
	import {
		BRAND_SUFFIX,
		DEFAULT_OG_IMAGE,
		DEFAULT_OG_IMAGE_ALT,
		SITE_NAME,
		SITE_URL,
		TWITTER_HANDLE,
		absoluteUrl,
		jsonLdScript
	} from '$lib/seo';

	interface Props {
		/** Page title. The brand suffix is appended unless it is already present. */
		title: string;
		description: string;
		/** Path of the canonical URL, e.g. "/blog/forty-two-jars". */
		path: string;
		type?: 'website' | 'article';
		image?: string;
		imageAlt?: string;
		keywords?: string[];
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		tags?: string[];
		noindex?: boolean;
		/** JSON-LD documents to inline. */
		jsonLd?: object[];
		/** Alternate feeds (RSS etc.). */
		feeds?: { title: string; href: string }[];
	}

	let {
		title,
		description,
		path,
		type = 'website',
		image = DEFAULT_OG_IMAGE,
		imageAlt = DEFAULT_OG_IMAGE_ALT,
		keywords = [],
		publishedTime,
		modifiedTime,
		section,
		tags = [],
		noindex = false,
		jsonLd = [],
		feeds = []
	}: Props = $props();

	const fullTitle = $derived(title.includes('Rōmy') ? title : title + BRAND_SUFFIX);
	const url = $derived(absoluteUrl(path));
	const imageUrl = $derived(absoluteUrl(image));
	const robots = $derived(
		noindex
			? 'noindex, follow'
			: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
	);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="title" content={fullTitle} />
	<meta name="description" content={description} />
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<meta name="robots" content={robots} />
	<meta name="googlebot" content={robots} />
	<link rel="canonical" href={url} />
	{#each feeds as feed (feed.href)}
		<link
			rel="alternate"
			type="application/rss+xml"
			title={feed.title}
			href={absoluteUrl(feed.href)}
		/>
	{/each}

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:secure_url" content={imageUrl} />
	<meta property="og:image:alt" content={imageAlt} />
	{#if image === DEFAULT_OG_IMAGE}
		<meta property="og:image:type" content="image/jpeg" />
		<meta property="og:image:width" content="1920" />
		<meta property="og:image:height" content="1080" />
	{/if}
	{#if type === 'article'}
		{#if publishedTime}<meta property="article:published_time" content={publishedTime} />{/if}
		{#if modifiedTime}<meta property="article:modified_time" content={modifiedTime} />{/if}
		{#if section}<meta property="article:section" content={section} />{/if}
		<meta property="article:author" content={SITE_URL} />
		<meta property="article:publisher" content={SITE_URL} />
		{#each tags as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
	{/if}

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={TWITTER_HANDLE} />
	<meta name="twitter:creator" content={TWITTER_HANDLE} />
	<meta name="twitter:url" content={url} />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#each jsonLd as doc, i (i)}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- jsonLdScript escapes <, > and & -->
		{@html jsonLdScript(doc)}
	{/each}
</svelte:head>
