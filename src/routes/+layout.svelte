<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import Lenis from 'lenis';
	import { gsap, ScrollTrigger, registerGsap } from '$lib/gsap';
	import ContactModal from '$lib/components/ui/ContactModal.svelte';
	import { contactModal } from '$lib/stores/contact.svelte';
	import { graph, jsonLdScript, organizationSchema, websiteSchema, TWITTER, BRAND } from '$lib/seo';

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
</script>

<!--
	Site-wide head only. Title, description, canonical, Open Graph URL/title/image
	and page JSON-LD are per-page — see $lib/components/Seo.svelte. Never put a
	canonical or <title> here: it would be duplicated onto every route.
-->
<svelte:head>
	<meta name="author" content="GetRomy LLC" />
	<meta name="publisher" content="GetRomy LLC" />
	<meta name="application-name" content={BRAND} />
	<meta name="apple-mobile-web-app-title" content={BRAND} />
	<meta name="format-detection" content="telephone=no" />
	<meta name="theme-color" content="#0d0d0e" media="(prefers-color-scheme: dark)" />
	<meta name="theme-color" content="#fcfcfc" media="(prefers-color-scheme: light)" />

	<meta property="og:site_name" content={BRAND} />
	<meta property="og:locale" content="en_US" />
	<meta name="twitter:site" content={TWITTER} />
	<meta name="twitter:creator" content={TWITTER} />

	<!-- Performance -->
	<link
		rel="preload"
		href="/fonts/Archivo-VariableFont_wdth,wght.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>

	<!-- Favicons -->
	<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
	<link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
	<link rel="shortcut icon" href="/favicon.ico" />
	<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
	<link rel="manifest" href="/site.webmanifest" />

	<!-- Discovery: feeds + LLM-readable site index -->
	<link
		rel="alternate"
		type="application/rss+xml"
		title="Rōmy Blog — Major Gifts, Donor Research & Nonprofit Fundraising"
		href="/blog/rss.xml"
	/>
	<link rel="alternate" type="text/plain" title="LLM site index" href="/llms.txt" />

	<!-- Site-wide entity graph (Organization + WebSite) -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html jsonLdScript(graph(organizationSchema(), websiteSchema()))}
</svelte:head>

{@render children()}

<ContactModal />
