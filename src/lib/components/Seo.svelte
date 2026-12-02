<script lang="ts">
	import {
		SITE_NAME,
		TWITTER,
		DEFAULT_OG_IMAGE,
		absoluteUrl,
		metaDescription,
		jsonLd
	} from '$lib/seo';

	interface Props {
		/** Full <title> text (already brand-suffixed). */
		title: string;
		description: string;
		/** Site-relative path, e.g. "/blog/forty-two-jars". */
		path: string;
		/** Optional shorter social title (defaults to `title`). */
		socialTitle?: string;
		type?: 'website' | 'article';
		keywords?: string[];
		image?: { url: string; width?: number; height?: number; alt?: string };
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		tags?: string[];
		noindex?: boolean;
		/** One or more JSON-LD documents. */
		schema?: unknown[];
	}

	let {
		title,
		description,
		path,
		socialTitle,
		type = 'website',
		keywords = [],
		image = DEFAULT_OG_IMAGE,
		publishedTime,
		modifiedTime,
		section,
		tags = [],
		noindex = false,
		schema = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const desc = $derived(metaDescription(description));
	const ogTitle = $derived(socialTitle ?? title);
	const img = $derived({ ...DEFAULT_OG_IMAGE, ...image, url: absoluteUrl(image.url) });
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
	<link rel="canonical" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={ogTitle} />
	<meta property="og:description" content={desc} />
	<meta property="og:image" content={img.url} />
	<meta property="og:image:secure_url" content={img.url} />
	{#if img.width}<meta property="og:image:width" content={String(img.width)} />{/if}
	{#if img.height}<meta property="og:image:height" content={String(img.height)} />{/if}
	{#if img.alt}<meta property="og:image:alt" content={img.alt} />{/if}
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
	<meta name="twitter:site" content={TWITTER} />
	<meta name="twitter:creator" content={TWITTER} />
	<meta name="twitter:title" content={ogTitle} />
	<meta name="twitter:description" content={desc} />
	<meta name="twitter:image" content={img.url} />
	{#if img.alt}<meta name="twitter:image:alt" content={img.alt} />{/if}

	{#each schema as doc, i (i)}
		{@html jsonLd(doc)}
	{/each}
</svelte:head>
