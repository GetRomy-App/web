// Single source of truth for everything search engines and AI crawlers read.

/**
 * The host the site is actually served from. The bare domain redirects here, so canonicals,
 * the sitemap and structured data must all use this exact origin: a canonical that points at
 * a redirect is a weak signal. If the primary domain changes in Vercel, change it here too.
 */
export const SITE = 'https://www.getromy.app';

export const SITE_NAME = 'Rōmy';
export const DEFAULT_TITLE = 'Rōmy — AI Donor Research & Prospect Research Software';
export const DEFAULT_DESCRIPTION =
	'AI prospect research and donor intelligence for small nonprofits. Find major donors with wealth indicators, giving history and affinity signals.';
export const BLOG_TITLE = 'Nonprofit Fundraising & Prospect Research Blog | Rōmy';
export const BLOG_DESCRIPTION =
	'Essays and research on major gifts, prospect research, donor stewardship, planned giving and AI donor intelligence for small nonprofit teams.';

export const OG_IMAGE = {
	url: `${SITE}/og-image.jpg`,
	width: 1200,
	height: 630,
	alt: 'Rōmy — donor intelligence for small nonprofits'
};

export type JsonLd = Record<string, unknown>;

const ORG_ID = `${SITE}/#organization`;
const WEBSITE_ID = `${SITE}/#website`;

/** Absolute URL for a site path. The homepage keeps its trailing slash. */
export function absoluteUrl(path: string): string {
	return SITE + path;
}

/** Serialise JSON-LD so that no string in it can close the script tag. */
export function jsonLdScript(nodes: JsonLd[]): string {
	const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(
		/</g,
		'\\u003c'
	);
	return `<script type="application/ld+json">${json}</` + 'script>';
}

export function organization(): JsonLd {
	return {
		'@type': 'Organization',
		'@id': ORG_ID,
		name: SITE_NAME,
		legalName: 'GetRomy LLC',
		alternateName: 'GetRomy',
		url: `${SITE}/`,
		logo: { '@type': 'ImageObject', url: `${SITE}/icon-logo.png`, width: 256, height: 256 },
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
}

export function website(): JsonLd {
	return {
		'@type': 'WebSite',
		'@id': WEBSITE_ID,
		name: SITE_NAME,
		alternateName: 'GetRomy',
		url: `${SITE}/`,
		description: DEFAULT_DESCRIPTION,
		inLanguage: 'en-US',
		publisher: { '@id': ORG_ID }
	};
}

export function softwareApplication(): JsonLd {
	return {
		'@type': 'SoftwareApplication',
		'@id': `${SITE}/#software`,
		name: SITE_NAME,
		url: `${SITE}/`,
		applicationCategory: 'BusinessApplication',
		applicationSubCategory: 'Prospect research software',
		operatingSystem: 'Web',
		description:
			'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
		image: `${SITE}/screenshot.webp`,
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

export function breadcrumbs(trail: { name: string; path: string }[]): JsonLd {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: trail.map((item, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: item.name,
			item: absoluteUrl(item.path)
		}))
	};
}

export function collectionPage(opts: {
	path: string;
	name: string;
	description: string;
	posts: { title: string; path: string }[];
}): JsonLd {
	return {
		'@type': 'CollectionPage',
		'@id': `${absoluteUrl(opts.path)}#webpage`,
		url: absoluteUrl(opts.path),
		name: opts.name,
		description: opts.description,
		inLanguage: 'en-US',
		isPartOf: { '@id': WEBSITE_ID },
		mainEntity: {
			'@type': 'ItemList',
			numberOfItems: opts.posts.length,
			itemListElement: opts.posts.map((p, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				name: p.title,
				url: absoluteUrl(p.path)
			}))
		}
	};
}

export function blogPosting(opts: {
	path: string;
	title: string;
	description: string;
	date: string;
	section: string;
	keywords: string[];
	wordCount: number;
}): JsonLd {
	const url = absoluteUrl(opts.path);
	return {
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: url,
		url,
		headline: opts.title,
		description: opts.description,
		image: OG_IMAGE.url,
		datePublished: opts.date,
		articleSection: opts.section,
		keywords: opts.keywords.join(', '),
		wordCount: opts.wordCount,
		inLanguage: 'en-US',
		isPartOf: { '@id': WEBSITE_ID },
		author: { '@id': ORG_ID },
		publisher: { '@id': ORG_ID }
	};
}
