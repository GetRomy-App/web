<script lang="ts">
	import {
		OG_IMAGE,
		absoluteUrl,
		jsonLdScript,
		organizationJsonLd,
		websiteJsonLd,
		type JsonLd
	} from '$lib/seo';

	interface Props {
		/** The full <title>, shown in search results. */
		title: string;
		description: string;
		/** Site-relative path; the canonical URL is built from it. */
		path: string;
		/** Title for link previews, when it should differ from the search title. */
		socialTitle?: string;
		keywords?: string;
		article?: { published: string; section: string };
		jsonLd?: JsonLd[];
	}

	let { title, description, path, socialTitle, keywords, article, jsonLd = [] }: Props = $props();

	const url = $derived(absoluteUrl(path));
	const shareTitle = $derived(socialTitle ?? title);
</script>

<!-- The only place per-page tags are set. svelte:head doesn't de-duplicate meta or link tags,
     so never add a canonical, description or og: tag to a layout or directly to a page. -->
<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if keywords}
		<meta name="keywords" content={keywords} />
	{/if}
	<link rel="canonical" href={url} />

	<meta property="og:type" content={article ? 'article' : 'website'} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={shareTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={OG_IMAGE.url} />
	<meta property="og:image:width" content={String(OG_IMAGE.width)} />
	<meta property="og:image:height" content={String(OG_IMAGE.height)} />
	<meta property="og:image:alt" content="Rōmy — Donor intelligence for small nonprofits" />
	{#if article}
		<meta property="article:published_time" content={article.published} />
		<meta property="article:section" content={article.section} />
	{/if}

	<meta name="twitter:title" content={shareTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={OG_IMAGE.url} />

	<!-- eslint-disable-next-line svelte/no-at-html-tags -- built from our own content, "<" escaped -->
	{@html jsonLdScript([organizationJsonLd, websiteJsonLd, ...jsonLd])}
</svelte:head>
