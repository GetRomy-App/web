<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import Lenis from 'lenis';
	import { gsap, ScrollTrigger, registerGsap } from '$lib/gsap';
	import ContactModal from '$lib/components/ui/ContactModal.svelte';
	import { contactModal } from '$lib/stores/contact.svelte';
	import {
		SITE_URL,
		SITE_NAME,
		ORG_NAME,
		ORG_ID,
		WEBSITE_ID,
		LOGO_URL,
		OG_IMAGE,
		OG_IMAGE_WIDTH,
		OG_IMAGE_HEIGHT,
		TWITTER_HANDLE,
		CORE_TOPICS,
		jsonLd
	} from '$lib/seo';

	let { children } = $props();

	registerGsap();

	let lenis = $state<Lenis>();

	onMount(() => {
		const instance = new Lenis();
		lenis = instance;

		instance.on('scroll', ScrollTrigger.update);

		gsap.ticker.add((time: number) => {
			instance.raf(time * 1000);
		});

		gsap.ticker.lagSmoothing(0);

		return () => {
			instance.destroy();
			lenis = undefined;
		};
	});

	// Freeze background scrolling while the contact dialog is open.
	$effect(() => {
		if (!lenis) return;
		if (contactModal.open) lenis.stop();
		else lenis.start();
	});

	// Site-wide entity graph only. Page-specific title, description, canonical and
	// og:url belong in each page's own head block, never in this layout, or every
	// URL on the site would claim to be the homepage.
	const siteGraph = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'Organization',
				'@id': ORG_ID,
				name: ORG_NAME,
				alternateName: [SITE_NAME, 'Romy', 'GetRomy'],
				url: SITE_URL,
				logo: { '@type': 'ImageObject', url: LOGO_URL },
				description:
					'GetRomy LLC builds Rōmy, an AI donor intelligence and prospect research platform for small nonprofits.',
				knowsAbout: CORE_TOPICS,
				contactPoint: {
					'@type': 'ContactPoint',
					email: 'solomon@getromy.app',
					contactType: 'sales'
				},
				sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
			},
			{
				'@type': 'WebSite',
				'@id': WEBSITE_ID,
				name: SITE_NAME,
				alternateName: 'Romy',
				url: SITE_URL,
				inLanguage: 'en-US',
				publisher: { '@id': ORG_ID }
			}
		]
	};
</script>

<svelte:head>
	<meta name="author" content="GetRomy LLC" />
	<meta
		name="robots"
		content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
	/>
	<meta name="theme-color" content="#0d0d0e" media="(prefers-color-scheme: dark)" />
	<meta name="theme-color" content="#fcfcfc" media="(prefers-color-scheme: light)" />
	<meta name="application-name" content="Rōmy" />
	<meta name="apple-mobile-web-app-title" content="Rōmy" />

	<!-- Open Graph (site-wide defaults; each page sets title/description/url/type) -->
	<meta property="og:site_name" content="Rōmy" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content={OG_IMAGE} />
	<meta property="og:image:secure_url" content={OG_IMAGE} />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content={String(OG_IMAGE_WIDTH)} />
	<meta property="og:image:height" content={String(OG_IMAGE_HEIGHT)} />
	<meta property="og:image:alt" content="Rōmy — AI donor intelligence for small nonprofits" />

	<!-- Twitter / X (falls back to each page's og:title / og:description) -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content={TWITTER_HANDLE} />
	<meta name="twitter:creator" content={TWITTER_HANDLE} />
	<meta name="twitter:image" content={OG_IMAGE} />
	<meta name="twitter:image:alt" content="Rōmy — AI donor intelligence for small nonprofits" />

	<!-- Feeds & machine-readable summaries (RSS readers, AI answer engines) -->
	<link rel="alternate" type="application/rss+xml" title="Rōmy Blog" href="/blog/rss.xml" />
	<link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt" />

	<!-- Performance -->
	<link
		rel="preload"
		href="/fonts/Archivo-VariableFont_wdth,wght.woff2"
		as="font"
		type="font/woff2"
		crossorigin
	/>
	<link rel="dns-prefetch" href="//api.github.com" />
	<link rel="preconnect" href="//api.github.com" crossorigin />

	<!-- Favicons -->
	<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
	<link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
	<link rel="shortcut icon" href="/favicon.ico" />
	<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
	<link rel="manifest" href="/site.webmanifest" />

	<!-- Structured Data (JSON-LD) -->
	{@html jsonLd(siteGraph)}
</svelte:head>

{@render children()}

<ContactModal />
