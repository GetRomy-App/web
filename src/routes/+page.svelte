<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { gsap, ScrollTrigger } from '$lib/gsap';

	import Navbar from '$lib/components/landing/Navbar.svelte';
	import Seo from '$lib/components/seo/Seo.svelte';
	import { ORG_ID, absoluteUrl } from '$lib/seo';
	import Hero from '$lib/components/landing/Hero.svelte';
	import Story from '$lib/components/landing/Story.svelte';
	import Features from '$lib/components/landing/Features.svelte';
	import CTA from '$lib/components/landing/CTA.svelte';
	import Footer from '$lib/components/landing/Footer.svelte';

	const description =
		'Rōmy helps small nonprofits find new major donors. AI prospect research, wealth indicators and giving history at a fraction of the cost of enterprise tools.';

	const softwareSchema = {
		'@context': 'https://schema.org',
		'@type': 'SoftwareApplication',
		name: 'Rōmy',
		url: absoluteUrl('/'),
		applicationCategory: 'BusinessApplication',
		operatingSystem: 'Web',
		description,
		screenshot: absoluteUrl('/screenshot.webp'),
		// Published monthly plans: Growth $29, Pro $89, Scale $199.
		offers: {
			'@type': 'AggregateOffer',
			priceCurrency: 'USD',
			lowPrice: '29',
			highPrice: '199',
			offerCount: 3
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
	title="AI Prospect Research for Small Nonprofits | Rōmy"
	socialTitle="Rōmy — Donor Intelligence for Small Nonprofits"
	{description}
	path="/"
	keywords={[
		'AI prospect research',
		'donor intelligence',
		'prospect research tool',
		'wealth screening for nonprofits',
		'donor research software',
		'major donor prospecting',
		'small nonprofit fundraising',
		'affordable wealth screening'
	]}
	jsonLd={[softwareSchema]}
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
