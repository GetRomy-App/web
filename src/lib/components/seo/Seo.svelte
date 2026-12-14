<script lang="ts">
	import {
		DEFAULT_OG_IMAGE,
		SITE_NAME,
		absoluteUrl,
		clampDescription,
		jsonLdScript,
		withBrand
	} from '$lib/seo';

	interface Props {
		/** Page title without brand suffix (brand is appended unless already present). */
		title: string;
		description: string;
		/** Site-relative path, e.g. "/blog/my-post". Used for canonical + og:url. */
		path: string;
		type?: 'website' | 'article';
		keywords?: string[];
		image?: { url: string; width?: number; height?: number; alt?: string };
		publishedTime?: string;
		modifiedTime?: string;
		section?: string;
		noindex?: boolean;
		jsonLd?: unknown[];
	}

	let {
		title,
		description,
		path,
		type = 'website',
		keywords = [],
		image = DEFAULT_OG_IMAGE,
		publishedTime,
		modifiedTime,
		section,
		noindex = false,
		jsonLd = []
	}: Props = $props();

	const fullTitle = $derived(withBrand(title));
	const desc = $derived(clampDescription(description));
	const url = $derived(absoluteUrl(path));
	const img = $derived({ ...DEFAULT_OG_IMAGE, ...image, url: absoluteUrl(image.url) });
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
	<link rel="canonical" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={desc} />
	<meta property="og:image" content={img.url} />
	<meta property="og:image:secure_url" content={img.url} />
	{#if img.width}<meta property="og:image:width" content={String(img.width)} />{/if}
	{#if img.height}<meta property="og:image:height" content={String(img.height)} />{/if}
	{#if img.alt}<meta property="og:image:alt" content={img.alt} />{/if}
	{#if type === 'article'}
		{#if publishedTime}<meta property="article:published_time" content={publishedTime} />{/if}
		{#if modifiedTime ?? publishedTime}
			<meta property="article:modified_time" content={modifiedTime ?? publishedTime} />
		{/if}
		{#if section}<meta property="article:section" content={section} />{/if}
		{#each keywords as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
	{/if}

	<!-- Twitter -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content="@RomyFindsMoney" />
	<meta name="twitter:creator" content="@RomyFindsMoney" />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={desc} />
	<meta name="twitter:image" content={img.url} />
	{#if img.alt}<meta name="twitter:image:alt" content={img.alt} />{/if}

	{#each jsonLd as block, i (i)}
		{@html jsonLdScript(block)}
	{/each}
</svelte:head>
