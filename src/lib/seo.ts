/**
 * Single source of truth for everything search engines and AI crawlers read.
 *
 * SITE_URL must be the host the site actually serves from. getromy.app
 * redirects to www.getromy.app, so canonicals, the sitemap and structured data
 * all use www. If the primary domain is ever switched in Vercel, change it here
 * (and in static/robots.txt).
 */
export const SITE_URL = 'https://www.getromy.app';
export const SITE_NAME = 'Rōmy';

export const HOME_TITLE = 'Rōmy — AI Prospect Research & Donor Intelligence';
export const HOME_DESCRIPTION =
	'AI prospect research software for small nonprofits. Find major donors with wealth indicators, giving history and affinity signals, without an enterprise contract.';

export const OG_IMAGE = {
	path: '/og-romy.jpg',
	width: 1200,
	height: 630,
	alt: 'Rōmy — donor intelligence for small nonprofits'
};

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const BLOG_ID = `${SITE_URL}/blog#blog`;

export type JsonLd = Record<string, unknown>;

export function absoluteUrl(path: string): string {
	return path.startsWith('http') ? path : `${SITE_URL}${path}`;
}

/** Serialise JSON-LD into a script tag, escaping `<` so content can't close the tag. */
export function jsonLdScript(nodes: JsonLd[]): string {
	const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(
		/</g,
		'\\u003c'
	);
	return `<script type="application/ld+json">${json}</` + 'script>';
}

export const organizationSchema: JsonLd = {
	'@type': 'Organization',
	'@id': ORG_ID,
	name: SITE_NAME,
	legalName: 'GetRomy LLC',
	alternateName: 'GetRomy',
	url: `${SITE_URL}/`,
	logo: {
		'@type': 'ImageObject',
		url: `${SITE_URL}/web-app-manifest-512x512.png`,
		width: 512,
		height: 512
	},
	description: 'Donor intelligence platform for small nonprofits',
	knowsAbout: [
		'Prospect research',
		'Donor intelligence',
		'Wealth screening',
		'Major gift fundraising',
		'Planned giving',
		'Donor stewardship',
		'Nonprofit fundraising'
	],
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteSchema: JsonLd = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	name: SITE_NAME,
	alternateName: ['GetRomy', 'getromy.app'],
	url: `${SITE_URL}/`,
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

/** Prices are the published monthly plans (Growth $29, Pro $89, Scale $199). */
export const softwareSchema: JsonLd = {
	'@type': 'SoftwareApplication',
	'@id': `${SITE_URL}/#software`,
	name: SITE_NAME,
	url: `${SITE_URL}/`,
	image: `${SITE_URL}${OG_IMAGE.path}`,
	screenshot: `${SITE_URL}/screenshot.webp`,
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Prospect research software',
	operatingSystem: 'Web',
	description: HOME_DESCRIPTION,
	audience: { '@type': 'Audience', audienceType: 'Small nonprofits and fundraising teams' },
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
};

export function breadcrumbSchema(items: { name: string; path: string }[]): JsonLd {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: item.name,
			item: absoluteUrl(item.path)
		}))
	};
}

interface PostLike {
	title: string;
	date: string;
	tag: string;
	seo_title: string;
	seo_description: string;
	keywords: string[];
	word_count: number;
}

export function postSchema(post: PostLike, path: string): JsonLd {
	const url = absoluteUrl(path);
	return {
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		url,
		mainEntityOfPage: url,
		headline: post.title,
		alternativeHeadline: post.seo_title,
		description: post.seo_description,
		keywords: post.keywords,
		articleSection: post.tag,
		datePublished: post.date,
		wordCount: post.word_count,
		inLanguage: 'en-US',
		isAccessibleForFree: true,
		image: absoluteUrl(OG_IMAGE.path),
		author: { '@id': ORG_ID },
		publisher: { '@id': ORG_ID },
		isPartOf: { '@id': path.startsWith('/blog/') ? BLOG_ID : WEBSITE_ID }
	};
}

export function collectionSchema(
	options: { name: string; description: string; path: string; isBlog?: boolean },
	posts: { title: string; path: string }[]
): JsonLd {
	return {
		'@type': options.isBlog ? 'Blog' : 'CollectionPage',
		'@id': options.isBlog ? BLOG_ID : `${absoluteUrl(options.path)}#page`,
		name: options.name,
		description: options.description,
		url: absoluteUrl(options.path),
		inLanguage: 'en-US',
		publisher: { '@id': ORG_ID },
		[options.isBlog ? 'blogPost' : 'hasPart']: posts.map((p) => ({
			'@type': 'BlogPosting',
			headline: p.title,
			url: absoluteUrl(p.path)
		}))
	};
}
