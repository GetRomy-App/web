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
	import {
		SITE_URL,
		ORG_ID,
		WEBSITE_ID,
		SOFTWARE_ID,
		OG_IMAGE,
		CORE_TOPICS,
		jsonLd
	} from '$lib/seo';

	const title = 'Rōmy — AI Prospect Research & Donor Intelligence for Nonprofits';
	const description =
		'Rōmy is AI prospect research for small nonprofits: find major donors with wealth indicators, giving history and affinity signals — no enterprise contract.';
	const url = `${SITE_URL}/`;

	const homeGraph = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebPage',
				'@id': `${url}#webpage`,
				url,
				name: title,
				description,
				inLanguage: 'en-US',
				isPartOf: { '@id': WEBSITE_ID },
				about: { '@id': SOFTWARE_ID },
				primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE }
			},
			{
				'@type': 'SoftwareApplication',
				'@id': SOFTWARE_ID,
				name: 'Rōmy',
				alternateName: 'Romy',
				url: SITE_URL,
				applicationCategory: 'BusinessApplication',
				applicationSubCategory: 'Nonprofit prospect research and donor intelligence',
				operatingSystem: 'Web browser',
				image: OG_IMAGE,
				screenshot: `${SITE_URL}/screenshot.png`,
				description:
					'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
				audience: {
					'@type': 'Audience',
					audienceType:
						'Small nonprofits, development directors, major gift officers and prospect researchers'
				},
				keywords: CORE_TOPICS.join(', '),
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

<svelte:head>
	<title>{title}</title>
	<meta name="title" content={title} />
	<meta name="description" content={description} />
	<meta
		name="keywords"
		content="prospect research software, donor intelligence, AI prospect research, wealth screening for nonprofits, major donor prospecting, small nonprofit fundraising software, donor research tool, giving history, affordable wealth screening, major gift fundraising"
	/>
	<link rel="canonical" href={url} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	{@html jsonLd(homeGraph)}
</svelte:head>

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
