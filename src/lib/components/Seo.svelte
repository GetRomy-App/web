<script lang="ts">
	import {
		OG_IMAGE,
		SITE_NAME,
		absoluteUrl,
		jsonLdScript,
		organizationSchema,
		websiteSchema,
		type JsonLd
	} from '$lib/seo';

	interface Props {
		title: string;
		description?: string;
		/** Site-relative path of the page, e.g. "/blog". */
		path: string;
		keywords?: string[];
		/** Social card title, when it should differ from the <title>. */
		socialTitle?: string;
		article?: { published: string; section: string };
		schema?: JsonLd[];
	}

	let {
		title,
		description = '',
		path,
		keywords = [],
		socialTitle,
		article,
		schema = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const image = absoluteUrl(OG_IMAGE.path);
	const cardTitle = $derived(socialTitle ?? title);
</script>

<!-- Every page renders exactly one of these. Page-level tags must never go in +layout.svelte:
     Svelte doesn't dedupe <meta>/<link>, so they would be emitted twice and conflict. -->
<svelte:head>
	<title>{title}</title>
	{#if description}
		<meta name="description" content={description} />
	{/if}
	{#if keywords.length}
		<meta name="keywords" content={keywords.join(', ')} />
	{/if}
	<link rel="canonical" href={url} />

	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:type" content={article ? 'article' : 'website'} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={cardTitle} />
	{#if description}
		<meta property="og:description" content={description} />
	{/if}
	<meta property="og:image" content={image} />
	<meta property="og:image:width" content={String(OG_IMAGE.width)} />
	<meta property="og:image:height" content={String(OG_IMAGE.height)} />
	<meta property="og:image:alt" content={OG_IMAGE.alt} />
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
	<meta name="twitter:title" content={cardTitle} />
	{#if description}
		<meta name="twitter:description" content={description} />
	{/if}
	<meta name="twitter:image" content={image} />
	<meta name="twitter:image:alt" content={OG_IMAGE.alt} />

	{@html jsonLdScript([organizationSchema, websiteSchema, ...schema])}
</svelte:head>
