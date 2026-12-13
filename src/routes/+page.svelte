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
		SITE,
		SOFTWARE_ID,
		ORG_ID,
		WEBSITE_ID,
		CORE_KEYWORDS,
		organizationSchema,
		websiteSchema
	} from '$lib/seo';

	const seoTitle = 'Rōmy — AI Prospect Research & Donor Intelligence for Small Nonprofits';
	const seoDescription =
		'AI prospect research for small nonprofits. Rōmy finds major donors through wealth indicators, giving history and affinity signals, at a fraction of the cost.';

	const homeSchema = {
		'@context': 'https://schema.org',
		'@graph': [
			organizationSchema,
			websiteSchema,
			{
				'@type': 'WebPage',
				'@id': `${SITE}/#webpage`,
				url: `${SITE}/`,
				name: seoTitle,
				description: seoDescription,
				inLanguage: 'en-US',
				isPartOf: { '@id': WEBSITE_ID },
				about: { '@id': SOFTWARE_ID },
				publisher: { '@id': ORG_ID }
			},
			{
				'@type': 'SoftwareApplication',
				'@id': SOFTWARE_ID,
				name: 'Rōmy',
				alternateName: ['Romy', 'Rōmy Donor Intelligence'],
				url: SITE,
				applicationCategory: 'BusinessApplication',
				applicationSubCategory: 'Nonprofit prospect research and donor intelligence',
				operatingSystem: 'Web browser (macOS, Windows, Linux)',
				description:
					'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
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
			}
		]
	};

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
	keywords={CORE_KEYWORDS}
	schema={homeSchema}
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
