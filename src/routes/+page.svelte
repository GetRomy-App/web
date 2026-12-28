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
	import { ORG_ID, SITE_NAME, SITE_URL } from '$lib/seo';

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
	ogTitle="Rōmy — Donor Intelligence for Small Nonprofits"
	description="Find new major donors without an enterprise contract. Rōmy is AI prospect research and wealth screening software priced for small nonprofits."
	path="/"
	keywords={[
		'prospect research software',
		'AI prospect research',
		'wealth screening for nonprofits',
		'donor intelligence platform',
		'find major donors',
		'small nonprofit fundraising software'
	]}
	schema={[
		{
			'@type': 'SoftwareApplication',
			'@id': `${SITE_URL}/#software`,
			name: SITE_NAME,
			url: `${SITE_URL}/`,
			applicationCategory: 'BusinessApplication',
			applicationSubCategory: 'Prospect research and wealth screening software',
			operatingSystem: 'Web',
			description:
				'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
			audience: { '@type': 'Audience', audienceType: 'Small nonprofits' },
			screenshot: `${SITE_URL}/screenshot.webp`,
			// Published monthly plans, see /blog/how-we-built-donor-intelligence.
			offers: {
				'@type': 'AggregateOffer',
				lowPrice: '29',
				highPrice: '199',
				offerCount: 3,
				priceCurrency: 'USD'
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
	]}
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
