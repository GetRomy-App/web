/**
 * Shared SEO / GEO helpers: site identity, URL + description helpers and
 * schema.org JSON-LD builders used by every page's <Seo> head.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const LEGAL_NAME = 'GetRomy LLC';
export const APP_URL = 'https://intel.getromy.app';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og/romy-og.png`;
export const DEFAULT_OG_IMAGE_ALT =
	'Rōmy — AI donor prospect research and donor intelligence for small nonprofits';
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

export const HOME_TITLE = 'Rōmy — AI Donor Prospect Research for Small Nonprofits';
export const HOME_DESCRIPTION =
	'Rōmy is AI prospect research and donor intelligence for small nonprofits: wealth indicators, giving history and affinity signals to find major donors, affordably.';

/** Core topics Rōmy should be associated with — reused in keywords + schema `about`/`knowsAbout`. */
export const CORE_TOPICS = [
	'prospect research',
	'donor intelligence',
	'wealth screening',
	'major gift fundraising',
	'nonprofit fundraising',
	'donor prospecting',
	'giving capacity',
	'philanthropic giving history',
	'donor cultivation',
	'small nonprofit fundraising'
];

export const HOME_KEYWORDS = [
	'AI prospect research',
	'donor prospect research',
	'donor intelligence software',
	'wealth screening for nonprofits',
	'affordable wealth screening',
	'major donor prospecting',
	'find major donors',
	'prospect research tool',
	'nonprofit fundraising software',
	'small nonprofit fundraising',
	'giving capacity',
	'giving history',
	'donor wealth indicators',
	'DonorSearch alternative',
	'iWave alternative',
	'Windfall alternative'
];

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	if (path === '/' || path === '') return `${SITE_URL}/`;
	return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/** Trim a description to fit a search snippet (~158 chars), on a word boundary. */
export function clampDescription(text: string, max = 158): string {
	const clean = text.replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
	if (sentenceEnd > max * 0.6) return cut.slice(0, sentenceEnd + 1);
	return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—–-]+$/, '') + '…';
}

/** Append the brand to a page title when it fits in ~60 chars. */
export function withBrand(title: string, max = 60): string {
	if (title.includes(SITE_NAME)) return title;
	const branded = `${title} | ${SITE_NAME}`;
	return branded.length <= max ? branded : title;
}

/** Serialise JSON-LD so it can never break out of its <script> tag. */
export function jsonLdScript(data: unknown): string {
	const json = JSON.stringify(data)
		.replace(/</g, '\\u003c')
		.replace(/>/g, '\\u003e')
		.replace(/&/g, '\\u0026')
		.replace(/\u2028/g, '\\u2028')
		.replace(/\u2029/g, '\\u2029');
	return `<script type="application/ld+json">${json}</script>`;
}

export function toIsoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Schema builders
// ---------------------------------------------------------------------------

export function organizationSchema() {
	return {
		'@type': 'Organization',
		'@id': ORG_ID,
		name: SITE_NAME,
		legalName: LEGAL_NAME,
		alternateName: ['Romy', 'GetRomy', 'Rōmy Donor Intelligence'],
		url: `${SITE_URL}/`,
		logo: { '@type': 'ImageObject', url: LOGO_URL, width: 256, height: 256 },
		image: DEFAULT_OG_IMAGE,
		description:
			'Rōmy is an AI donor intelligence and prospect research platform built for small nonprofits.',
		slogan: 'Donor intelligence, reimagined.',
		knowsAbout: CORE_TOPICS,
		contactPoint: {
			'@type': 'ContactPoint',
			email: 'solomon@getromy.app',
			contactType: 'sales',
			availableLanguage: 'English'
		},
		sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
	};
}

export function websiteSchema() {
	return {
		'@type': 'WebSite',
		'@id': WEBSITE_ID,
		url: `${SITE_URL}/`,
		name: SITE_NAME,
		alternateName: ['Romy', 'GetRomy'],
		description: HOME_DESCRIPTION,
		inLanguage: 'en-US',
		publisher: { '@id': ORG_ID }
	};
}

export function softwareSchema() {
	return {
		'@type': 'SoftwareApplication',
		'@id': SOFTWARE_ID,
		name: SITE_NAME,
		alternateName: 'Rōmy Donor Intelligence',
		url: APP_URL,
		applicationCategory: 'BusinessApplication',
		applicationSubCategory: 'Nonprofit prospect research and donor intelligence',
		operatingSystem: 'Web browser',
		description:
			'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
		image: `${SITE_URL}/screenshot.png`,
		screenshot: `${SITE_URL}/screenshot.png`,
		audience: {
			'@type': 'BusinessAudience',
			audienceType: 'Small nonprofits, development officers, and major gift fundraisers'
		},
		publisher: { '@id': ORG_ID },
		featureList: [
			'AI-powered donor prospect research',
			'Wealth indicator screening',
			'Giving history analysis',
			'Affinity signal detection',
			'Actionable donor profiles with connection points, giving capacity, and outreach angles',
			'No enterprise contracts or per-seat licensing'
		]
	};
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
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

export function webPageSchema(opts: {
	path: string;
	title: string;
	description: string;
	type?: string;
	dateModified?: string;
}) {
	const url = absoluteUrl(opts.path);
	return {
		'@type': opts.type ?? 'WebPage',
		'@id': `${url}#webpage`,
		url,
		name: opts.title,
		description: opts.description,
		inLanguage: 'en-US',
		isPartOf: { '@id': WEBSITE_ID },
		publisher: { '@id': ORG_ID },
		...(opts.dateModified ? { dateModified: opts.dateModified } : {})
	};
}

export interface ArticleInput {
	path: string;
	headline: string;
	description: string;
	datePublished: string;
	dateModified?: string;
	section?: string;
	keywords?: string[];
	wordCount?: number;
	image?: string;
	type?: 'BlogPosting' | 'Article' | 'TechArticle';
	blogPath?: string;
}

export function articleSchema(a: ArticleInput) {
	const url = absoluteUrl(a.path);
	return {
		'@type': a.type ?? 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		url,
		headline: a.headline.slice(0, 110),
		description: a.description,
		image: [a.image ?? DEFAULT_OG_IMAGE],
		datePublished: a.datePublished,
		dateModified: a.dateModified ?? a.datePublished,
		inLanguage: 'en-US',
		author: { '@id': ORG_ID },
		publisher: { '@id': ORG_ID },
		isPartOf: { '@id': a.blogPath ? `${SITE_URL}${a.blogPath}#blog` : BLOG_ID },
		...(a.section ? { articleSection: a.section } : {}),
		...(a.keywords?.length ? { keywords: a.keywords.join(', ') } : {}),
		...(a.wordCount ? { wordCount: a.wordCount } : {}),
		about: (a.keywords ?? []).slice(0, 4).map((k) => ({ '@type': 'Thing', name: k })),
		isAccessibleForFree: true
	};
}

export function graph(...nodes: unknown[]) {
	return { '@context': 'https://schema.org', '@graph': nodes };
}
