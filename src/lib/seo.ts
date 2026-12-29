/**
 * The host the site is actually served from. getromy.app redirects to www, so canonicals,
 * the sitemap and structured data must all use www — a canonical that points at a redirect
 * is a conflicting signal. If the primary domain ever changes in Vercel, change it here too.
 */
export const SITE_URL = 'https://www.getromy.app';
export const SITE_NAME = 'Rōmy';
export const OG_IMAGE = `${SITE_URL}/og-image.png`;

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function absoluteUrl(path: string): string {
	return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

/** Serialise JSON-LD into a script tag, escaping `<` so content can't close the tag early. */
export function jsonLdScript(data: unknown): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</` + 'script>';
}

export const organizationSchema = {
	'@type': 'Organization',
	'@id': ORG_ID,
	name: SITE_NAME,
	legalName: 'GetRomy LLC',
	alternateName: 'GetRomy',
	url: `${SITE_URL}/`,
	logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-logo.png`, width: 256, height: 256 },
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
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales'
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const siteSchema = {
	'@context': 'https://schema.org',
	'@graph': [
		organizationSchema,
		{
			'@type': 'WebSite',
			'@id': WEBSITE_ID,
			name: SITE_NAME,
			alternateName: 'GetRomy',
			url: `${SITE_URL}/`,
			inLanguage: 'en-US',
			publisher: { '@id': ORG_ID }
		}
	]
};

export const softwareSchema = {
	'@context': 'https://schema.org',
	'@type': 'SoftwareApplication',
	name: SITE_NAME,
	url: `${SITE_URL}/`,
	image: `${SITE_URL}/screenshot.webp`,
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Donor prospect research software',
	operatingSystem: 'Web',
	description:
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
	audience: { '@type': 'Audience', audienceType: 'Small nonprofits and fundraising teams' },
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

export function breadcrumbSchema(items: { name: string; path: string }[]) {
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

export function collectionSchema(
	page: { type: 'Blog' | 'CollectionPage'; name: string; description: string; path: string },
	posts: { title: string; path: string }[]
) {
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

export function articleSchema(
	post: { title: string; date: string; tag: string; description: string; keywords: string },
	path: string
) {
	const url = absoluteUrl(path);
	return {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		headline: post.title,
		description: post.description,
		keywords: post.keywords,
		articleSection: post.tag,
		datePublished: post.date,
		dateModified: post.date,
		inLanguage: 'en-US',
		url,
		mainEntityOfPage: url,
		image: OG_IMAGE,
		isPartOf: { '@id': WEBSITE_ID },
		author: { '@id': ORG_ID, '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
		publisher: { '@id': ORG_ID }
	};
}
