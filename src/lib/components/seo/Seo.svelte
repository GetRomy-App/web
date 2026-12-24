<script lang="ts">
	import {
		OG_IMAGE,
		SITE_NAME,
		TWITTER_HANDLE,
		absoluteUrl,
		organizationSchema,
		renderJsonLd,
		websiteSchema,
		type JsonLd
	} from '$lib/seo';

	interface Props {
		/** Full <title>, brand included. */
		title: string;
		description: string;
		/** Site-relative path of the canonical URL, e.g. "/blog". */
		path: string;
		/** Title for social cards; defaults to `title`. */
		socialTitle?: string;
		keywords?: string[];
		article?: { published: string; section: string };
		/** Page-specific schema.org nodes, added to the Organization + WebSite graph. */
		schema?: JsonLd[];
	}

	let {
		title,
		description,
		path,
		socialTitle = title,
		keywords = [],
		article,
		schema = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const image = absoluteUrl(OG_IMAGE.path);
	const jsonLd = $derived(renderJsonLd([organizationSchema(), websiteSchema(), ...schema]));
</script>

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
	<meta name="twitter:site" content={TWITTER_HANDLE} />
	<meta name="twitter:creator" content={TWITTER_HANDLE} />
	<meta name="twitter:title" content={socialTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />

	<!-- eslint-disable-next-line svelte/no-at-html-tags -- escaped by renderJsonLd -->
	{@html jsonLd}
</svelte:head>
