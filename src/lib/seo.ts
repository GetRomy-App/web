/**
 * Single source of truth for canonical URLs and structured data.
 *
 * SITE must be the host that answers 200. getromy.app redirects to www.getromy.app, so
 * canonicals, the sitemap and robots.txt all have to name www. If the primary domain ever
 * changes in Vercel, change it here and in static/robots.txt.
 */
export const SITE = 'https://www.getromy.app';
export const BRAND = 'Rōmy';

export const OG_IMAGE = {
	url: `${SITE}/og-donor-intelligence.png`,
	width: 1200,
	height: 630,
	alt: 'Rōmy — Donor intelligence, reimagined.'
};

export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;

export type JsonLd = Record<string, unknown>;

export function absoluteUrl(path: string): string {
	return path === '/' ? `${SITE}/` : `${SITE}${path}`;
}

/** Serialise for an inline <script>; escaping "<" stops content from closing the tag early. */
export function jsonLdScript(data: JsonLd): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</` + 'script>';
}

export const organizationSchema: JsonLd = {
	'@context': 'https://schema.org',
	'@type': 'Organization',
	'@id': ORG_ID,
	name: BRAND,
	legalName: 'GetRomy LLC',
	url: absoluteUrl('/'),
	logo: `${SITE}/web-app-manifest-512x512.png`,
	description: 'Donor intelligence platform for small nonprofits',
	knowsAbout: [
		'Prospect research',
		'Wealth screening',
		'Donor intelligence',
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

export const websiteSchema: JsonLd = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	name: BRAND,
	url: absoluteUrl('/'),
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

export const softwareSchema: JsonLd = {
	'@context': 'https://schema.org',
	'@type': 'SoftwareApplication',
	name: BRAND,
	url: absoluteUrl('/'),
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Donor prospect research software',
	operatingSystem: 'Web',
	description:
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
	audience: { '@type': 'Audience', audienceType: 'Small nonprofit fundraising teams' },
	image: OG_IMAGE.url,
	screenshot: `${SITE}/screenshot.webp`,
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

export function breadcrumbSchema(items: { name: string; path: string }[]): JsonLd {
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

export interface SeoPost {
	slug: string;
	title: string;
	date: string;
	tag: string;
	seo_description: string;
	keywords: string[];
}

export function postSchema(post: SeoPost, path: string): JsonLd {
	const url = absoluteUrl(path);
	return {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		headline: post.title,
		description: post.seo_description,
		datePublished: post.date,
		articleSection: post.tag,
		keywords: post.keywords.join(', '),
		inLanguage: 'en-US',
		isAccessibleForFree: true,
		image: OG_IMAGE.url,
		url,
		mainEntityOfPage: url,
		author: { '@type': 'Organization', '@id': ORG_ID, name: BRAND, url: absoluteUrl('/') },
		publisher: { '@type': 'Organization', '@id': ORG_ID, name: BRAND, url: absoluteUrl('/') }
	};
}

export function collectionSchema(
	page: { type: 'Blog' | 'CollectionPage'; name: string; description: string; path: string },
	posts: { title: string; path: string }[]
): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': page.type,
		name: page.name,
		description: page.description,
		url: absoluteUrl(page.path),
		inLanguage: 'en-US',
		isPartOf: { '@id': WEBSITE_ID },
		publisher: { '@id': ORG_ID },
		mainEntity: {
			'@type': 'ItemList',
			numberOfItems: posts.length,
			itemListElement: posts.map((post, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				name: post.title,
				url: absoluteUrl(post.path)
			}))
		}
	};
}
