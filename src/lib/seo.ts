import type { PostMeta } from '$lib/content';

/**
 * The host the site is actually served from. getromy.app redirects here, so
 * canonicals, the sitemap and structured data must all use this exact origin.
 * If the primary domain changes in Vercel, change it here and in static/robots.txt.
 */
export const SITE_URL = 'https://www.getromy.app';
export const SITE_NAME = 'Rōmy';
export const TWITTER_HANDLE = '@RomyFindsMoney';

export const OG_IMAGE = {
	path: '/og-romy.png',
	width: 1200,
	height: 630,
	alt: 'Rōmy: donor intelligence for small nonprofits'
};

export const PRODUCT_DESCRIPTION =
	'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research, wealth indicators, and giving history.';

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const APP_ID = `${SITE_URL}/#software`;

export type JsonLd = Record<string, unknown>;

export function absoluteUrl(path: string): string {
	return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

/** Serialise JSON-LD for inline embedding; escaping "<" prevents a "</script>" breakout. */
export function renderJsonLd(graph: JsonLd[]): string {
	const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(
		/</g,
		'\\u003c'
	);
	return `<script type="application/ld+json">${json}</` + 'script>';
}

export function organizationSchema(): JsonLd {
	return {
		'@type': 'Organization',
		'@id': ORG_ID,
		name: SITE_NAME,
		legalName: 'GetRomy LLC',
		alternateName: 'GetRomy',
		url: absoluteUrl('/'),
		logo: {
			'@type': 'ImageObject',
			url: absoluteUrl('/web-app-manifest-512x512.png'),
			width: 512,
			height: 512
		},
		description: 'Donor intelligence platform for small nonprofits',
		knowsAbout: [
			'Prospect research',
			'Wealth screening',
			'Major gift fundraising',
			'Planned giving',
			'Donor stewardship',
			'Nonprofit fundraising'
		],
		contactPoint: {
			'@type': 'ContactPoint',
			email: 'solomon@getromy.app',
			contactType: 'sales'
		},
		sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
	};
}

export function websiteSchema(): JsonLd {
	return {
		'@type': 'WebSite',
		'@id': SITE_ID,
		name: SITE_NAME,
		alternateName: ['GetRomy', 'getromy.app'],
		url: absoluteUrl('/'),
		inLanguage: 'en-US',
		publisher: { '@id': ORG_ID }
	};
}

export function softwareSchema(): JsonLd {
	return {
		'@type': 'SoftwareApplication',
		'@id': APP_ID,
		name: SITE_NAME,
		url: absoluteUrl('/'),
		image: absoluteUrl(OG_IMAGE.path),
		screenshot: absoluteUrl('/screenshot.webp'),
		applicationCategory: 'BusinessApplication',
		applicationSubCategory: 'Donor prospect research',
		operatingSystem: 'Web',
		description: PRODUCT_DESCRIPTION,
		audience: { '@type': 'Audience', audienceType: 'Small nonprofit fundraising teams' },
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
}

export function breadcrumbSchema(items: { name: string; path: string }[]): JsonLd {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: [{ name: 'Home', path: '/' }, ...items].map((item, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: item.name,
			item: absoluteUrl(item.path)
		}))
	};
}

export function collectionSchema(
	type: 'Blog' | 'CollectionPage',
	page: { name: string; description: string; path: string },
	posts: PostMeta[]
): JsonLd {
	return {
		'@type': type,
		'@id': `${absoluteUrl(page.path)}#collection`,
		name: page.name,
		description: page.description,
		url: absoluteUrl(page.path),
		inLanguage: 'en-US',
		isPartOf: { '@id': SITE_ID },
		publisher: { '@id': ORG_ID },
		[type === 'Blog' ? 'blogPost' : 'hasPart']: posts.map((post) => ({
			'@type': 'BlogPosting',
			'@id': `${absoluteUrl(postPath(post))}#article`,
			headline: post.title,
			url: absoluteUrl(postPath(post)),
			datePublished: post.date
		}))
	};
}

export function articleSchema(post: PostMeta, wordCount: number): JsonLd {
	const url = absoluteUrl(postPath(post));
	return {
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: url,
		url,
		headline: post.title,
		alternativeHeadline: post.seo_title,
		description: post.seo_description,
		keywords: post.keywords,
		articleSection: post.tag,
		datePublished: post.date,
		wordCount,
		inLanguage: 'en-US',
		isAccessibleForFree: true,
		image: absoluteUrl(OG_IMAGE.path),
		author: { '@id': ORG_ID },
		publisher: { '@id': ORG_ID },
		isPartOf: { '@id': SITE_ID }
	};
}

/** Benchmark posts live under /labs; everything else under /blog. */
export function postPath(post: Pick<PostMeta, 'slug' | 'has_benchmarks'>): string {
	return `${post.has_benchmarks ? '/labs/blog' : '/blog'}/${post.slug}`;
}
