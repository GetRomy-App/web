<script lang="ts">
	import {
		SITE_NAME,
		TWITTER_HANDLE,
		DEFAULT_OG_IMAGE,
		DEFAULT_DESCRIPTION,
		absoluteUrl,
		clampDescription,
		isoDate,
		jsonLdScript,
		graph
	} from '$lib/seo';

	interface Props {
		/** Full <title>. Pass `brand: true` to append " | Rōmy". */
		title: string;
		brand?: boolean;
		description?: string;
		/** Site-relative path, e.g. "/blog/forty-two-jars". Used for canonical + og:url. */
		path: string;
		type?: 'website' | 'article';
		image?: string;
		imageAlt?: string;
		keywords?: string[];
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		noindex?: boolean;
		/** schema.org nodes; rendered as one @graph. */
		schema?: object[];
	}

	let {
		title,
		brand = false,
		description = DEFAULT_DESCRIPTION,
		path,
		type = 'website',
		image = DEFAULT_OG_IMAGE,
		imageAlt = 'Rōmy — AI donor intelligence for small nonprofits',
		keywords = [],
		publishedTime,
		modifiedTime,
		section,
		noindex = false,
		schema = []
	}: Props = $props();

	const fullTitle = $derived(brand ? `${title} | ${SITE_NAME}` : title);
	const desc = $derived(clampDescription(description));
	const url = $derived(absoluteUrl(path));
	const img = $derived(absoluteUrl(image));
	const published = $derived(isoDate(publishedTime));
	const modified = $derived(isoDate(modifiedTime ?? publishedTime));
	const robots = $derived(
		noindex
			? 'noindex, follow'
			: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
	);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={desc} />
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<meta name="robots" content={robots} />
	<meta name="googlebot" content={robots} />
	<meta name="bingbot" content={robots} />
	<link rel="canonical" href={url} />
	<link rel="alternate" hreflang="en" href={url} />
	<link rel="alternate" hreflang="x-default" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={desc} />
	<meta property="og:image" content={img} />
	<meta property="og:image:secure_url" content={img} />
	<meta property="og:image:alt" content={imageAlt} />
	{#if type === 'article'}
		{#if published}<meta property="article:published_time" content={published} />{/if}
		{#if modified}<meta property="article:modified_time" content={modified} />{/if}
		{#if section}<meta property="article:section" content={section} />{/if}
		<meta property="article:publisher" content="https://x.com/RomyFindsMoney" />
		{#each keywords.slice(0, 8) as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
	{/if}

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={TWITTER_HANDLE} />
	<meta name="twitter:creator" content={TWITTER_HANDLE} />
	<meta name="twitter:url" content={url} />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={desc} />
	<meta name="twitter:image" content={img} />
	<meta name="twitter:image:alt" content={imageAlt} />
	{#if section}
		<meta name="twitter:label1" content="Filed under" />
		<meta name="twitter:data1" content={section} />
	{/if}

	{#if schema.length}
		{@html jsonLdScript(graph(...schema))}
	{/if}
</svelte:head>
