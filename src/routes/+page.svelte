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
	import { CORE_KEYWORDS, graph, softwareLd, breadcrumbLd } from '$lib/seo';

	const title = 'Rōmy — AI Donor Intelligence & Prospect Research for Small Nonprofits';
	const description =
		"Find major donors without enterprise pricing. Rōmy's AI prospect research surfaces wealth indicators, giving history, and affinity signals for small nonprofits.";
	const keywords = [
		...CORE_KEYWORDS,
		'donor discovery platform',
		'giving history',
		'donor wealth indicators',
		'affinity signals',
		'major donor prospecting',
		'fundraising intelligence',
		'nonprofit technology',
		'DonorSearch alternative',
		'iWave alternative',
		'WealthEngine alternative'
	].join(', ');
	const jsonLd = graph(
		softwareLd(),
		{
			'@type': 'WebPage',
			'@id': 'https://getromy.app/#webpage',
			url: 'https://getromy.app/',
			name: title,
			description,
			isPartOf: { '@id': 'https://getromy.app/#website' },
			about: { '@id': 'https://getromy.app/#software' },
			primaryImageOfPage: 'https://getromy.app/og-image.jpg',
			inLanguage: 'en-US'
		},
		breadcrumbLd([{ name: 'Home', path: '/' }])
	);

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

<Seo {title} {description} {keywords} path="/" {jsonLd} />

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
