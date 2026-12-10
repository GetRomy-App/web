<script lang="ts">
	import {
		SITE_NAME,
		BRAND_SUFFIX,
		TWITTER_HANDLE,
		DEFAULT_OG_IMAGE,
		DEFAULT_OG_IMAGE_ALT,
		absoluteUrl,
		clampDescription,
		isoDate,
		jsonLdScript,
		graph
	} from '$lib/seo';

	interface Props {
		/** Page title without the brand suffix (unless `rawTitle`). */
		title: string;
		/** Use `title` verbatim instead of appending " | Rōmy". */
		rawTitle?: boolean;
		description: string;
		/** Optional longer social description; defaults to `description`. */
		socialDescription?: string;
		/** Site-relative path, e.g. "/blog/my-post". */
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
		/** JSON-LD nodes (without @context); rendered as one @graph. */
		jsonLd?: unknown[];
	}

	let {
		title,
		rawTitle = false,
		description,
		socialDescription,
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
		jsonLd = []
	}: Props = $props();

	const fullTitle = $derived(rawTitle ? title : `${title}${BRAND_SUFFIX}`);
	const metaDescription = $derived(clampDescription(description, 160));
	const ogDescription = $derived(clampDescription(socialDescription ?? description, 300));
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
	<title>{fullTitle}</title>
	<meta name="description" content={metaDescription} />
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<meta name="robots" content={robots} />
	<meta name="googlebot" content={robots} />
	<meta name="bingbot" content={robots} />
	<link rel="canonical" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={ogDescription} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:secure_url" content={imageUrl} />
	<meta property="og:image:width" content="1920" />
	<meta property="og:image:height" content="1080" />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:alt" content={imageAlt} />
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
	<meta name="twitter:url" content={url} />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={ogDescription} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#if jsonLd.length}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- JSON-LD; jsonLdScript escapes < > & -->
		{@html jsonLdScript(graph(...jsonLd))}
	{/if}
</svelte:head>
