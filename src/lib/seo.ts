/**
 * Single source of truth for site-wide SEO / GEO (generative-engine) metadata.
 * Every page renders its <head> through `$lib/components/seo/Seo.svelte`, which
 * reads these constants — keep brand/keyword changes here.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const LEGAL_NAME = 'GetRomy LLC';
export const APP_URL = 'https://intel.getromy.app';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_OG_IMAGE_WIDTH = 1920;
export const DEFAULT_OG_IMAGE_HEIGHT = 1080;
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;

export const HOME_TITLE = 'Rōmy: AI Prospect Research & Wealth Screening for Nonprofits';
export const HOME_DESCRIPTION =
	'AI donor prospect research and wealth screening for small nonprofits. Rōmy finds major donors with giving history and affinity signals, at a fraction of the cost.';

/** Core topical keywords the whole site targets. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'AI prospect research',
	'donor prospect research',
	'prospect research software',
	'wealth screening',
	'wealth screening for nonprofits',
	'major gift fundraising',
	'major donor prospecting',
	'find major donors',
	'small nonprofit fundraising',
	'nonprofit fundraising software',
	'donor research tool',
	'giving history',
	'philanthropic capacity',
	'affordable prospect research',
	'AI for nonprofits'
];

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** ISO date (YYYY-MM-DD → full ISO) for schema.org / article:* tags. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
}

/** Trim a long excerpt to a SERP-safe meta description (≤ max chars, word boundary). */
export function clampDescription(text: string, max = 158): string {
	const clean = text.replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const sentence = cut.lastIndexOf('. ');
	if (sentence > max * 0.6) return cut.slice(0, sentence + 1);
	return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—–-]+$/, '') + '…';
}

/** Serialise JSON-LD safely for {@html} (no `</script>` breakouts). */
export function jsonLd(data: unknown): string {
	return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

export function breadcrumbs(items: { name: string; path: string }[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: item.name,
			item: absoluteUrl(item.path)
		}))
	};
}

export const organizationSchema = {
	'@context': 'https://schema.org',
	'@type': 'Organization',
	'@id': ORGANIZATION_ID,
	name: SITE_NAME,
	alternateName: ['GetRomy', 'Rōmy Donor Intelligence'],
	legalName: LEGAL_NAME,
	url: SITE_URL,
	logo: { '@type': 'ImageObject', url: LOGO_URL },
	image: DEFAULT_OG_IMAGE,
	description:
		'Rōmy is an AI donor intelligence and prospect research platform that helps small nonprofits find major donors at a fraction of the cost of enterprise wealth screening tools.',
	slogan: 'Donor intelligence, reimagined.',
	foundingLocation: { '@type': 'Place', name: 'Kerrville, Texas, USA' },
	areaServed: 'US',
	knowsAbout: [
		'Prospect research',
		'Wealth screening',
		'Major gift fundraising',
		'Donor stewardship',
		'Planned giving',
		'Nonprofit fundraising',
		'Philanthropy',
		'AI for nonprofits'
	],
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales',
		availableLanguage: 'English'
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App', APP_URL]
};

export const websiteSchema = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	name: SITE_NAME,
	alternateName: 'Rōmy Donor Intelligence',
	url: SITE_URL,
	inLanguage: 'en-US',
	publisher: { '@id': ORGANIZATION_ID }
};

export const softwareSchema = {
	'@context': 'https://schema.org',
	'@type': 'SoftwareApplication',
	'@id': SOFTWARE_ID,
	name: SITE_NAME,
	alternateName: 'Rōmy Donor Intelligence',
	url: SITE_URL,
	installUrl: APP_URL,
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Donor prospect research & wealth screening',
	operatingSystem: 'Web, macOS, Windows, Linux',
	image: DEFAULT_OG_IMAGE,
	screenshot: `${SITE_URL}/screenshot.png`,
	description:
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
	audience: {
		'@type': 'Audience',
		audienceType:
			'Small nonprofits, development directors, major gift officers, prospect researchers'
	},
	offers: {
		'@type': 'Offer',
		price: '0',
		priceCurrency: 'USD',
		availability: 'https://schema.org/InStock'
	},
	publisher: { '@id': ORGANIZATION_ID },
	featureList: [
		'AI-powered donor prospect research',
		'Wealth indicator screening',
		'Giving history analysis',
		'Affinity signal detection',
		'Actionable donor profiles',
		'No enterprise contracts required'
	],
	keywords: CORE_KEYWORDS.join(', ')
};

interface PostLike {
	slug: string;
	title: string;
	date: string;
	updated?: string;
	excerpt: string;
	tag: string;
	seo_title?: string;
	seo_description?: string;
	keywords?: string[];
	wordCount?: number;
	readingMinutes?: number;
}

/** Title / description / keywords / JSON-LD for a single article page. */
export function articleSeo(
	post: PostLike,
	opts: { basePath: '/blog' | '/labs/blog'; sectionName: string; sectionTitleSuffix: string }
) {
	const path = `${opts.basePath}/${post.slug}`;
	const url = absoluteUrl(path);
	const headline = post.seo_title || post.title;
	const title = `${headline} | ${opts.sectionTitleSuffix}`;
	const description = post.seo_description || clampDescription(post.excerpt);
	const keywords = post.keywords?.length
		? post.keywords
		: [
				post.tag.toLowerCase(),
				'nonprofit fundraising',
				'major gift fundraising',
				'donor stewardship'
			];
	const published = isoDate(post.date);
	const modified = isoDate(post.updated || post.date);

	const article = {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		url,
		headline: post.title.slice(0, 110),
		alternativeHeadline: post.seo_title || undefined,
		description,
		abstract: post.excerpt,
		image: [DEFAULT_OG_IMAGE],
		datePublished: published,
		dateModified: modified,
		inLanguage: 'en-US',
		articleSection: post.tag,
		keywords: keywords.join(', '),
		wordCount: post.wordCount,
		timeRequired: post.readingMinutes ? `PT${post.readingMinutes}M` : undefined,
		isAccessibleForFree: true,
		author: { '@id': ORGANIZATION_ID },
		publisher: { '@id': ORGANIZATION_ID },
		isPartOf: {
			'@type': 'Blog',
			'@id': `${SITE_URL}${opts.basePath === '/blog' ? '/blog' : '/labs'}#blog`,
			name: opts.sectionName
		},
		about: keywords.slice(0, 4).map((k) => ({ '@type': 'Thing', name: k }))
	};

	const crumbs = breadcrumbs(
		opts.basePath === '/blog'
			? [
					{ name: 'Home', path: '/' },
					{ name: 'Blog', path: '/blog' },
					{ name: post.title, path }
				]
			: [
					{ name: 'Home', path: '/' },
					{ name: 'Labs', path: '/labs' },
					{ name: post.title, path }
				]
	);

	return { path, title, description, keywords, schema: [article, crumbs] };
}
