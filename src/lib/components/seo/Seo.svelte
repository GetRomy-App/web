<script lang="ts">
	import { OG_IMAGE, TWITTER, absolute, isoDate, jsonLdScript, type JsonLd } from '$lib/seo';

	interface Props {
		/** Full <title> text, brand included. */
		title: string;
		description: string;
		/** Path of the canonical URL, e.g. "/blog/foo". */
		path: string;
		/** Optional shorter/punchier title for social cards (defaults to `title`). */
		socialTitle?: string;
		keywords?: string;
		type?: 'website' | 'article';
		image?: { url: string; width?: number; height?: number; alt?: string };
		published?: string;
		modified?: string;
		section?: string;
		tags?: string[];
		noindex?: boolean;
		jsonLd?: JsonLd | JsonLd[];
	}

	let {
		title,
		description,
		path,
		socialTitle,
		keywords,
		type = 'website',
		image = OG_IMAGE,
		published,
		modified,
		section,
		tags = [],
		noindex = false,
		jsonLd
	}: Props = $props();

	const url = $derived(absolute(path));
	const social = $derived(socialTitle ?? title);
	const robots = $derived(
		noindex
			? 'noindex, follow'
			: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if keywords}
		<meta name="keywords" content={keywords} />
	{/if}
	<meta name="robots" content={robots} />
	<link rel="canonical" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={social} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={absolute(image.url)} />
	<meta property="og:image:secure_url" content={absolute(image.url)} />
	{#if image.width}<meta property="og:image:width" content={String(image.width)} />{/if}
	{#if image.height}<meta property="og:image:height" content={String(image.height)} />{/if}
	{#if image.alt}<meta property="og:image:alt" content={image.alt} />{/if}

	{#if type === 'article'}
		{#if published}<meta property="article:published_time" content={isoDate(published)} />{/if}
		{#if modified || published}
			<meta property="article:modified_time" content={isoDate(modified || published)} />
		{/if}
		<meta property="article:author" content="https://getromy.app" />
		{#if section}<meta property="article:section" content={section} />{/if}
		{#each tags as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
	{/if}

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={TWITTER} />
	<meta name="twitter:creator" content={TWITTER} />
	<meta name="twitter:url" content={url} />
	<meta name="twitter:title" content={social} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={absolute(image.url)} />
	{#if image.alt}<meta name="twitter:image:alt" content={image.alt} />{/if}

	{#if jsonLd}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- JSON-LD from our own data; `<` is escaped in jsonLdScript -->
		{@html jsonLdScript(jsonLd)}
	{/if}
</svelte:head>
