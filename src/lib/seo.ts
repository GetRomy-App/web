import type { PostMeta } from '$lib/content';

/**
 * The canonical origin. It must be the host that actually serves the site: getromy.app redirects
 * to www.getromy.app, and a canonical that points at a redirect sends search engines a mixed signal.
 * If the primary domain in Vercel ever changes, change this and static/robots.txt together.
 */
export const SITE_URL = 'https://www.getromy.app';
export const SITE_NAME = 'Rōmy';
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const OG_IMAGE_ALT = 'Rōmy — Donor intelligence, reimagined.';

export const HOME_DESCRIPTION =
	'AI prospect research for small nonprofits. Rōmy finds new major donors with wealth indicators, giving history and affinity signals, at a fraction of the cost.';

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export type JsonLd = Record<string, unknown>;

export function absoluteUrl(path: string): string {
	return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

/** Serialise for an inline <script>, escaping "<" so content can never close the tag. */
export function jsonLdScript(data: JsonLd[]): string {
	const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': data });
	return `<script type="application/ld+json">${json.replace(/</g, '\\u003c')}</` + 'script>';
}

export const organizationLd: JsonLd = {
	'@type': 'Organization',
	'@id': ORG_ID,
	name: SITE_NAME,
	legalName: 'GetRomy LLC',
	alternateName: 'GetRomy',
	url: `${SITE_URL}/`,
	logo: `${SITE_URL}/web-app-manifest-512x512.png`,
	description: 'Donor intelligence platform for small nonprofits',
	knowsAbout: [
		'Prospect research',
		'Donor intelligence',
		'Wealth screening',
		'Major gift fundraising',
		'Planned giving',
		'Donor stewardship'
	],
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales'
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteLd: JsonLd = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	name: SITE_NAME,
	alternateName: 'GetRomy',
	url: `${SITE_URL}/`,
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

/** Plan prices as published in content/posts/small-nonprofit-fundraising-gap. Keep the two in step. */
export const PLANS = [
	{ name: 'Growth', yearly: 290, monthly: 29 },
	{ name: 'Pro', yearly: 890, monthly: 89 },
	{ name: 'Scale', yearly: 1990, monthly: 199 }
];

export const softwareLd: JsonLd = {
	'@type': 'SoftwareApplication',
	'@id': `${SITE_URL}/#software`,
	name: SITE_NAME,
	url: `${SITE_URL}/`,
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Prospect research and donor intelligence',
	operatingSystem: 'Web',
	description: HOME_DESCRIPTION,
	image: OG_IMAGE,
	screenshot: `${SITE_URL}/screenshot-light.webp`,
	audience: { '@type': 'Audience', audienceType: 'Small nonprofit fundraising teams' },
	offers: PLANS.map((plan) => ({
		'@type': 'Offer',
		name: `${SITE_NAME} ${plan.name} (annual)`,
		price: String(plan.yearly),
		priceCurrency: 'USD'
	})),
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

export function breadcrumbLd(items: { name: string; path: string }[]): JsonLd {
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

export function collectionLd(
	name: string,
	description: string,
	path: string,
	posts: PostMeta[]
): JsonLd {
	return {
		'@type': 'CollectionPage',
		'@id': absoluteUrl(path),
		url: absoluteUrl(path),
		name,
		description,
		inLanguage: 'en-US',
		isPartOf: { '@id': WEBSITE_ID },
		publisher: { '@id': ORG_ID },
		mainEntity: {
			'@type': 'ItemList',
			numberOfItems: posts.length,
			itemListElement: posts.map((post, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				url: absoluteUrl(postPath(post)),
				name: post.title
			}))
		}
	};
}

/** Benchmark posts live under /labs, everything else under /blog. */
export function postPath(post: Pick<PostMeta, 'slug' | 'has_benchmarks'>): string {
	return `${post.has_benchmarks ? '/labs' : ''}/blog/${post.slug}`;
}

export function articleLd(post: PostMeta & { wordCount: number }): JsonLd {
	const url = absoluteUrl(postPath(post));
	return {
		'@type': post.has_benchmarks ? 'TechArticle' : 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: url,
		url,
		headline: post.title,
		alternativeHeadline: post.seo_title,
		description: post.seo_description,
		abstract: post.excerpt,
		datePublished: post.date,
		articleSection: post.tag,
		keywords: post.keywords,
		wordCount: post.wordCount,
		inLanguage: 'en-US',
		isAccessibleForFree: true,
		image: OG_IMAGE,
		author: { '@id': ORG_ID },
		publisher: { '@id': ORG_ID },
		isPartOf: { '@id': WEBSITE_ID }
	};
}
