<script lang="ts">
	import {
		OG_IMAGE,
		OG_IMAGE_ALT,
		SITE_NAME,
		absoluteUrl,
		jsonLdScript,
		organizationLd,
		websiteLd,
		type JsonLd
	} from '$lib/seo';

	interface Props {
		/** Full <title>, brand included. */
		title: string;
		description: string;
		/** Site-relative path of this page, e.g. "/blog". */
		path: string;
		keywords?: string[];
		/** Title for social cards, when it should differ from <title>. */
		socialTitle?: string;
		article?: { published: string; section: string };
		jsonLd?: JsonLd[];
	}

	let {
		title,
		description,
		path,
		keywords = [],
		socialTitle = title,
		article,
		jsonLd = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
</script>

<!-- The only place page-level tags are emitted. Svelte does not de-duplicate <meta> or
     <link rel="canonical"> between a layout and a page, so nothing here may also live in +layout. -->
<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<meta
		name="robots"
		content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
	/>
	<link rel="canonical" href={url} />

	<meta property="og:type" content={article ? 'article' : 'website'} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={socialTitle} />
	<meta property="og:description" content={description} />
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

	<!-- eslint-disable-next-line svelte/no-at-html-tags -- serialised and escaped by jsonLdScript -->
	{@html jsonLdScript([organizationLd, websiteLd, ...jsonLd])}
</svelte:head>
