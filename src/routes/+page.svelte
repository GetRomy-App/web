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
	import Seo from '$lib/components/seo/Seo.svelte';
	import {
		CORE_KEYWORDS,
		OG_IMAGE,
		ORG_ID,
		SITE_URL,
		SOFTWARE_ID,
		WEBSITE_ID,
		breadcrumbLd
	} from '$lib/seo';

	const title = 'Rōmy — Donor Intelligence & AI Prospect Research for Small Nonprofits';
	const description =
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research, wealth indicators, and giving history — at a price built for small teams.';

	const schema = [
		{
			'@type': 'WebPage',
			'@id': `${SITE_URL}/#webpage`,
			url: `${SITE_URL}/`,
			name: title,
			description,
			isPartOf: { '@id': WEBSITE_ID },
			about: { '@id': SOFTWARE_ID },
			primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE.url },
			inLanguage: 'en-US'
		},
		{
			'@type': ['SoftwareApplication', 'WebApplication'],
			'@id': SOFTWARE_ID,
			name: 'Rōmy',
			url: SITE_URL,
			applicationCategory: 'BusinessApplication',
			applicationSubCategory: 'Donor prospect research and wealth screening',
			operatingSystem: 'Web browser',
			browserRequirements: 'Requires a modern web browser',
			description:
				'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
			screenshot: `${SITE_URL}/screenshot.webp`,
			image: OG_IMAGE.url,
			audience: {
				'@type': 'Audience',
				audienceType: 'Small nonprofits, development directors, major gift officers, prospect researchers'
			},
			offers: {
				'@type': 'Offer',
				price: '0',
				priceCurrency: 'USD',
				availability: 'https://schema.org/InStock'
			},
			publisher: { '@id': ORG_ID },
			featureList: [
				'AI-powered donor prospect research',
				'Wealth indicator screening',
				'Giving history analysis',
				'Affinity signal detection',
				'Actionable donor profiles',
				'No enterprise contracts required'
			]
		},
		breadcrumbLd([{ name: 'Home', path: '/' }])
	];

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
	{title}
	{description}
	path="/"
	rawTitle
	keywords={CORE_KEYWORDS}
	{schema}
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
