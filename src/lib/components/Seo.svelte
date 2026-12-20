<script lang="ts">
	/**
	 * Per-page head metadata. Every route renders exactly one of these so each
	 * page gets a single, self-referencing canonical, its own title/description,
	 * full Open Graph + Twitter cards, and optional JSON-LD.
	 */
	import {
		absoluteUrl,
		jsonLdScript,
		DEFAULT_IMAGE,
		DEFAULT_IMAGE_WIDTH,
		DEFAULT_IMAGE_HEIGHT,
		BRAND
	} from '$lib/seo';

	interface Props {
		title: string;
		description: string;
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
		jsonLd?: object | null;
	}

	let {
		title,
		description,
		path,
		type = 'website',
		image = DEFAULT_IMAGE,
		imageAlt = `${BRAND} — AI donor intelligence for small nonprofits`,
		keywords = [],
		publishedTime,
		modifiedTime,
		section,
		tags = [],
		noindex = false,
		jsonLd = null
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const imageUrl = $derived(absoluteUrl(image));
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
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:secure_url" content={imageUrl} />
	<meta property="og:image:width" content={String(DEFAULT_IMAGE_WIDTH)} />
	<meta property="og:image:height" content={String(DEFAULT_IMAGE_HEIGHT)} />
	<meta property="og:image:alt" content={imageAlt} />
	{#if type === 'article'}
		{#if publishedTime}<meta property="article:published_time" content={publishedTime} />{/if}
		{#if modifiedTime ?? publishedTime}
			<meta property="article:modified_time" content={modifiedTime ?? publishedTime} />
		{/if}
		{#if section}<meta property="article:section" content={section} />{/if}
		{#each tags as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
		<meta property="article:publisher" content="https://x.com/RomyFindsMoney" />
	{/if}

	<!-- Twitter -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:url" content={url} />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#if jsonLd}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html jsonLdScript(jsonLd)}
	{/if}
</svelte:head>
