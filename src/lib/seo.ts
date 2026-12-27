import type { Post, PostMeta } from '$lib/content';

/**
 * The canonical origin. This must be the host that actually serves the site: getromy.app
 * currently redirects to www.getromy.app, so canonicals, the sitemap and structured data all
 * use www. If the primary domain changes in Vercel, change this one line to match.
 */
export const SITE_URL = 'https://www.getromy.app';
export const SITE_NAME = 'Rōmy';
export const OG_IMAGE = { url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630 };

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export type JsonLd = Record<string, unknown>;

export function absoluteUrl(path: string): string {
	return SITE_URL + path;
}

/** Benchmark posts live under /labs, everything else under /blog. */
export function postPath(post: Pick<PostMeta, 'slug' | 'has_benchmarks'>): string {
	return post.has_benchmarks ? `/labs/blog/${post.slug}` : `/blog/${post.slug}`;
}

/** Serialise a JSON-LD graph into a script tag, escaping "<" so content can't close the tag. */
export function jsonLdScript(nodes: JsonLd[]): string {
	const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes });
	return `<script type="application/ld+json">${json.replace(/</g, '\\u003c')}</` + 'script>';
}

export const organizationJsonLd: JsonLd = {
	'@type': 'Organization',
	'@id': ORGANIZATION_ID,
	name: SITE_NAME,
	legalName: 'GetRomy LLC',
	alternateName: 'GetRomy',
	url: `${SITE_URL}/`,
	logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-logo.png`, width: 256, height: 256 },
	description: 'Donor intelligence platform for small nonprofits',
	knowsAbout: [
		'Donor prospect research',
		'Wealth screening',
		'Major gift fundraising',
		'Donor stewardship',
		'Planned giving',
		'Nonprofit fundraising'
	],
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteJsonLd: JsonLd = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	url: `${SITE_URL}/`,
	name: SITE_NAME,
	alternateName: 'GetRomy',
	inLanguage: 'en-US',
	publisher: { '@id': ORGANIZATION_ID }
};

/** Prices mirror the plans published in the "small-nonprofit-fundraising-gap" post. */
export const softwareJsonLd: JsonLd = {
	'@type': 'SoftwareApplication',
	'@id': `${SITE_URL}/#software`,
	name: SITE_NAME,
	url: `${SITE_URL}/`,
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Donor prospect research software',
	operatingSystem: 'Web',
	image: OG_IMAGE.url,
	screenshot: `${SITE_URL}/screenshot.webp`,
	description:
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
	audience: { '@type': 'Audience', audienceType: 'Small nonprofits and fundraising teams' },
	offers: {
		'@type': 'AggregateOffer',
		priceCurrency: 'USD',
		lowPrice: '29',
		highPrice: '199',
		offerCount: 3
	},
	publisher: { '@id': ORGANIZATION_ID },
	featureList: [
		'AI-powered donor prospect research',
		'Wealth indicator screening',
		'Giving history analysis',
		'Affinity signal detection',
		'Actionable donor profiles',
		'No enterprise contracts required'
	]
};

function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLd {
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

export function articleJsonLd(post: Post): JsonLd[] {
	const path = postPath(post);
	const url = absoluteUrl(path);
	const section = post.has_benchmarks
		? { name: 'Labs', path: '/labs' }
		: { name: 'Blog', path: '/blog' };

	return [
		{
			'@type': 'BlogPosting',
			'@id': `${url}#article`,
			mainEntityOfPage: url,
			url,
			headline: post.title,
			alternativeHeadline: post.seo_title,
			description: post.seo_description,
			image: OG_IMAGE.url,
			datePublished: post.date,
			articleSection: post.tag,
			keywords: post.keywords,
			wordCount: post.word_count,
			inLanguage: 'en-US',
			isAccessibleForFree: true,
			author: { '@id': ORGANIZATION_ID },
			publisher: { '@id': ORGANIZATION_ID },
			isPartOf: { '@id': WEBSITE_ID }
		},
		breadcrumbJsonLd([{ name: 'Home', path: '/' }, section, { name: post.title, path }])
	];
}

export function postListJsonLd(name: string, path: string, posts: PostMeta[]): JsonLd[] {
	const url = absoluteUrl(path);
	return [
		{
			'@type': 'CollectionPage',
			'@id': `${url}#page`,
			url,
			name,
			inLanguage: 'en-US',
			isPartOf: { '@id': WEBSITE_ID },
			mainEntity: {
				'@type': 'ItemList',
				numberOfItems: posts.length,
				itemListElement: posts.map((post, i) => ({
					'@type': 'ListItem',
					position: i + 1,
					name: post.title,
					url: absoluteUrl(postPath(post))
				}))
			}
		},
		breadcrumbJsonLd([
			{ name: 'Home', path: '/' },
			{ name, path }
		])
	];
}
