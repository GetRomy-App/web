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
	import { softwareLd, SITE_URL, WEBSITE_ID, SOFTWARE_ID, ORG_ID, CORE_KEYWORDS } from '$lib/seo';

	const homeTitle = 'Rōmy: AI Prospect Research & Donor Intelligence for Nonprofits';
	const homeDescription =
		'Rōmy is AI prospect research for small nonprofits. Find new major donors with wealth indicators, giving history and affinity signals, minus enterprise pricing.';
	const homeSocial =
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research, wealth indicators, and giving history — at a price built for small teams.';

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
	title={homeTitle}
	rawTitle
	description={homeDescription}
	socialDescription={homeSocial}
	path="/"
	keywords={[
		...CORE_KEYWORDS,
		'nonprofit donor intelligence',
		'donor discovery platform',
		'giving history',
		'donor wealth indicators',
		'DonorSearch alternative',
		'iWave alternative',
		'WealthEngine alternative'
	]}
	jsonLd={[
		softwareLd,
		{
			'@type': 'WebPage',
			'@id': `${SITE_URL}/#webpage`,
			url: `${SITE_URL}/`,
			name: homeTitle,
			description: homeDescription,
			isPartOf: { '@id': WEBSITE_ID },
			about: { '@id': SOFTWARE_ID },
			publisher: { '@id': ORG_ID },
			primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE_URL}/screenshot.png` },
			inLanguage: 'en-US'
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
