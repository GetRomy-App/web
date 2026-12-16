<script lang="ts">
	import {
		SITE_NAME,
		TWITTER_HANDLE,
		DEFAULT_OG_IMAGE,
		DEFAULT_OG_IMAGE_WIDTH,
		DEFAULT_OG_IMAGE_HEIGHT,
		absoluteUrl,
		isoDate,
		jsonLdScript,
		metaDescription
	} from '$lib/seo';

	interface Props {
		/** Full <title> text. */
		title: string;
		/** Page description; trimmed to snippet length automatically. */
		description?: string;
		/** Site-relative path of the canonical URL, e.g. "/blog/forty-two-jars". */
		path: string;
		type?: 'website' | 'article';
		keywords?: string[];
		image?: string;
		imageAlt?: string;
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		tags?: string[];
		noindex?: boolean;
		/** JSON-LD objects to emit for this page. */
		schema?: unknown[];
	}

	let {
		title,
		description = '',
		path,
		type = 'website',
		keywords = [],
		image = DEFAULT_OG_IMAGE,
		imageAlt = 'Rōmy — AI donor intelligence and prospect research for small nonprofits',
		publishedTime,
		modifiedTime,
		section,
		tags = [],
		noindex = false,
		schema = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const desc = $derived(description ? metaDescription(description) : '');
	const imageUrl = $derived(absoluteUrl(image));
	const isDefaultImage = $derived(imageUrl === DEFAULT_OG_IMAGE);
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
	{#if desc}
		<meta name="description" content={desc} />
	{/if}
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<meta name="robots" content={robots} />
	<link rel="canonical" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	{#if desc}
		<meta property="og:description" content={desc} />
	{/if}
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:secure_url" content={imageUrl} />
	<meta property="og:image:alt" content={imageAlt} />
	{#if isDefaultImage}
		<meta property="og:image:type" content="image/jpeg" />
		<meta property="og:image:width" content={String(DEFAULT_OG_IMAGE_WIDTH)} />
		<meta property="og:image:height" content={String(DEFAULT_OG_IMAGE_HEIGHT)} />
	{/if}
	{#if type === 'article'}
		{#if published}
			<meta property="article:published_time" content={published} />
		{/if}
		{#if modified}
			<meta property="article:modified_time" content={modified} />
		{/if}
		{#if section}
			<meta property="article:section" content={section} />
		{/if}
		{#each tags as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
		<meta property="article:publisher" content="https://x.com/RomyFindsMoney" />
	{/if}

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={TWITTER_HANDLE} />
	<meta name="twitter:creator" content={TWITTER_HANDLE} />
	<meta name="twitter:title" content={title} />
	{#if desc}
		<meta name="twitter:description" content={desc} />
	{/if}
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#each schema as item, i (i)}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- JSON-LD is escaped by jsonLdScript -->
		{@html jsonLdScript(item)}
	{/each}
</svelte:head>
