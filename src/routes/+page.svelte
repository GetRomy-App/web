<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { gsap, ScrollTrigger } from '$lib/gsap';

	import Navbar from '$lib/components/landing/Navbar.svelte';
	import Hero from '$lib/components/landing/Hero.svelte';
	import Story from '$lib/components/landing/Story.svelte';
	import Features from '$lib/components/landing/Features.svelte';
	import CTA from '$lib/components/landing/CTA.svelte';
	import Footer from '$lib/components/landing/Footer.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import {
		SITE_URL,
		WEBSITE_ID,
		SOFTWARE_ID,
		ORG_ID,
		graph,
		keywordsFor,
		softwareSchema
	} from '$lib/seo';

	const seoTitle = 'Rōmy — AI Donor Intelligence & Prospect Research for Small Nonprofits';
	const seoDescription =
		'Rōmy is AI donor intelligence for small nonprofits: prospect research, wealth screening, and giving history to find new major donors at a fraction of the cost.';
	const seoSchema = graph(softwareSchema(), {
		'@type': 'WebPage',
		'@id': `${SITE_URL}/#webpage`,
		url: `${SITE_URL}/`,
		name: seoTitle,
		description: seoDescription,
		inLanguage: 'en-US',
		isPartOf: { '@id': WEBSITE_ID },
		about: { '@id': SOFTWARE_ID },
		mainEntity: { '@id': SOFTWARE_ID },
		publisher: { '@id': ORG_ID },
		primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE_URL}/og-image.jpg` }
	});

	let mainContent: HTMLElement;
	let footerText: HTMLElement;

	onMount(() => {
		gsap.to(mainContent, {
			scale: 0.95,
			borderRadius: '24px',
			scrollTrigger: {
				trigger: mainContent,
				start: 'bottom bottom',
				end: 'bottom 70%',
				scrub: true
			}
		});

		gsap.fromTo(
			footerText,
			{ opacity: 0, y: 20 },
			{
				opacity: 1,
				y: 0,
				scrollTrigger: {
					trigger: mainContent,
					start: 'bottom 90%',
					end: 'bottom 70%',
					scrub: true
				}
			}
		);
	});
</script>

<Seo
	title={seoTitle}
	description={seoDescription}
	path="/"
	keywords={keywordsFor(undefined, ['donor intelligence software', 'AI wealth screening', 'prospect research for small nonprofits', 'affordable wealth screening', 'find major donors'])}
	schema={seoSchema}
/>

<Footer bind:footerText />

<Navbar />

<div bind:this={mainContent} class="main-content px-4 md:px-8 overflow-hidden">
	<div
		class="border-gray-alpha-100 divide-gray-alpha-100 flex min-h-screen flex-col items-center divide-y border-x"
	>
		<Hero />
		<Features />
		<Story />
		<CTA />
	</div>
</div>

<style>
	.main-content {
		position: relative;
		z-index: 1;
		background: var(--background);
		margin-bottom: 280px;
		transform-origin: center bottom;
	}
</style>
