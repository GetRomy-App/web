<script lang="ts">
	import {
		SITE_NAME,
		TWITTER,
		DEFAULT_IMAGE,
		DEFAULT_IMAGE_WIDTH,
		DEFAULT_IMAGE_HEIGHT,
		absoluteUrl,
		jsonLd
	} from '$lib/seo';

	interface Props {
		title: string;
		description: string;
		path: string;
		keywords?: string[];
		type?: 'website' | 'article';
		image?: string;
		imageAlt?: string;
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		tags?: string[];
		schema?: unknown;
		noindex?: boolean;
	}

	let {
		title,
		description,
		path,
		keywords = [],
		type = 'website',
		image = DEFAULT_IMAGE,
		imageAlt = 'Rōmy — AI donor intelligence for small nonprofits',
		publishedTime,
		modifiedTime,
		section,
		tags = [],
		schema,
		noindex = false
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const imageUrl = $derived(absoluteUrl(image));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="title" content={title} />
	<meta name="description" content={description} />
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<meta
		name="robots"
		content={noindex
			? 'noindex, follow'
			: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}
	/>
	<link rel="canonical" href={url} />
	<link rel="alternate" hreflang="en-us" href={url} />
	<link rel="alternate" hreflang="x-default" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:secure_url" content={imageUrl} />
	<meta property="og:image:width" content={String(DEFAULT_IMAGE_WIDTH)} />
	<meta property="og:image:height" content={String(DEFAULT_IMAGE_HEIGHT)} />
	<meta property="og:image:alt" content={imageAlt} />
	{#if type === 'article'}
		{#if publishedTime}
			<meta property="article:published_time" content={publishedTime} />
			<meta property="article:modified_time" content={modifiedTime ?? publishedTime} />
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
	<meta name="twitter:site" content={TWITTER} />
	<meta name="twitter:creator" content={TWITTER} />
	<meta name="twitter:url" content={url} />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#if schema}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html jsonLd(schema)}
	{/if}
</svelte:head>
