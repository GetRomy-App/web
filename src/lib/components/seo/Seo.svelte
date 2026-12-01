<script lang="ts">
	import {
		SITE_NAME,
		TWITTER,
		DEFAULT_OG_IMAGE,
		DEFAULT_OG_IMAGE_ALT,
		ORG_NAME,
		absoluteUrl,
		metaDescription
	} from '$lib/seo';

	interface ArticleMeta {
		published?: string;
		modified?: string;
		section?: string;
		tags?: string[];
		author?: string;
	}

	interface Props {
		/** Full <title> text. */
		title: string;
		/** Social title (defaults to `title`). */
		ogTitle?: string;
		description: string;
		/** Social description (defaults to `description`). */
		ogDescription?: string;
		/** Path (e.g. "/blog/foo") or absolute URL. Used for canonical + og:url. */
		path: string;
		type?: 'website' | 'article';
		image?: string;
		imageAlt?: string;
		keywords?: string;
		robots?: string;
		article?: ArticleMeta;
		/** One or more schema.org objects rendered as JSON-LD. */
		jsonLd?: object[];
	}

	let {
		title,
		ogTitle,
		description,
		ogDescription,
		path,
		type = 'website',
		image = DEFAULT_OG_IMAGE,
		imageAlt = DEFAULT_OG_IMAGE_ALT,
		keywords,
		robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
		article,
		jsonLd = []
	}: Props = $props();

	const url = $derived(absoluteUrl(path));
	const desc = $derived(metaDescription(description));
	const socialDesc = $derived(metaDescription(ogDescription ?? description, 200));
	const socialTitle = $derived(ogTitle ?? title);
	const img = $derived(absoluteUrl(image));

	/** Escape "<" so JSON-LD can never close its own <script> tag. */
	function ld(obj: object): string {
		return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}<\/script>`;
	}
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	{#if keywords}
		<meta name="keywords" content={keywords} />
	{/if}
	<meta name="robots" content={robots} />
	<meta name="googlebot" content={robots} />
	<link rel="canonical" href={url} />
	<link rel="alternate" hreflang="en-us" href={url} />
	<link rel="alternate" hreflang="x-default" href={url} />

	<!-- Open Graph -->
	<meta property="og:type" content={type} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={socialTitle} />
	<meta property="og:description" content={socialDesc} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content={img} />
	<meta property="og:image:secure_url" content={img} />
	<meta property="og:image:alt" content={imageAlt} />
	{#if img.endsWith('og-image.jpg')}
		<meta property="og:image:type" content="image/jpeg" />
		<meta property="og:image:width" content="1920" />
		<meta property="og:image:height" content="1080" />
	{/if}

	{#if type === 'article' && article}
		{#if article.published}
			<meta property="article:published_time" content={article.published} />
		{/if}
		{#if article.modified ?? article.published}
			<meta property="article:modified_time" content={article.modified ?? article.published} />
		{/if}
		{#if article.section}
			<meta property="article:section" content={article.section} />
		{/if}
		<meta property="article:author" content={article.author ?? ORG_NAME} />
		<meta property="article:publisher" content="https://getromy.app" />
		{#each article.tags ?? [] as tag}
			<meta property="article:tag" content={tag} />
		{/each}
	{/if}

	<!-- Twitter -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={TWITTER} />
	<meta name="twitter:creator" content={TWITTER} />
	<meta name="twitter:url" content={url} />
	<meta name="twitter:title" content={socialTitle} />
	<meta name="twitter:description" content={socialDesc} />
	<meta name="twitter:image" content={img} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#each jsonLd as obj}
		{@html ld(obj)}
	{/each}
</svelte:head>
