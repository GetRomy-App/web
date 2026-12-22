<script lang="ts">
	import {
		OG_IMAGE,
		OG_IMAGE_ALT,
		SITE_NAME,
		absoluteUrl,
		jsonLdScript,
		type JsonLd
	} from '$lib/seo';

	interface Props {
		/** Full document title, brand included. */
		title: string;
		description: string;
		/** Root-relative canonical path, e.g. "/blog". */
		path: string;
		/** Share-card title; defaults to the document title. */
		socialTitle?: string;
		keywords?: string[];
		article?: { published: string; section: string };
		jsonLd?: JsonLd[];
	}

	let {
		title,
		description,
		path,
		socialTitle = title,
		keywords = [],
		article,
		jsonLd = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
</script>

<!-- The only place page-level tags are emitted. Svelte does not de-duplicate meta/link tags, so
     repeating any of these in +layout.svelte would give every page two canonicals. -->
<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<link rel="canonical" href={url} />

	<meta property="og:type" content={article ? 'article' : 'website'} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={socialTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content={OG_IMAGE} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={OG_IMAGE_ALT} />
	{#if article}
		<meta property="article:published_time" content={article.published} />
		<meta property="article:section" content={article.section} />
		{#each keywords as keyword (keyword)}
			<meta property="article:tag" content={keyword} />
		{/each}
	{/if}

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content="@RomyFindsMoney" />
	<meta name="twitter:creator" content="@RomyFindsMoney" />
	<meta name="twitter:title" content={socialTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={OG_IMAGE} />
	<meta name="twitter:image:alt" content={OG_IMAGE_ALT} />

	{#each jsonLd as data, i (i)}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- escaped in jsonLdScript -->
		{@html jsonLdScript(data)}
	{/each}
</svelte:head>
