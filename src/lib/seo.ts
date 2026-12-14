/**
 * Central SEO / GEO configuration.
 *
 * Every route renders its own <Seo /> so each page ships exactly one <title>,
 * one meta description and one canonical URL. The root layout only emits tags
 * that are genuinely site-wide (favicons, theme colour, Organization/WebSite
 * structured data).
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const LEGAL_NAME = 'GetRomy LLC';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const APP_URL = 'https://intel.getromy.app';
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;
export const DEFAULT_OG_IMAGE = {
	url: `${SITE_URL}/og-image.jpg`,
	width: 1920,
	height: 1080,
	alt: 'Rōmy — AI prospect research and donor intelligence for small nonprofits'
};

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

export const HOME_TITLE = 'Rōmy — AI Prospect Research & Donor Intelligence for Small Nonprofits';
export const HOME_DESCRIPTION =
	'Rōmy is AI prospect research for small nonprofits: find new major donors with wealth indicators, giving history and affinity signals, at a fraction of the cost of wealth screening.';

/** Core topical keywords the whole site should be associated with. */
export const CORE_KEYWORDS = [
	'prospect research',
	'donor intelligence',
	'AI prospect research',
	'major donor prospecting',
	'wealth screening',
	'donor research software',
	'nonprofit fundraising software',
	'small nonprofit fundraising',
	'major gifts',
	'donor discovery',
	'giving capacity',
	'wealth indicators',
	'philanthropic giving history',
	'donor retention',
	'fundraising for small nonprofits'
];

/** Brand-suffix a page title, unless it already carries the brand. */
export function withBrand(title: string): string {
	return title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
}

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Normalise a frontmatter date to full ISO-8601, or undefined if unparseable. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
}

/** Trim a long excerpt to a SERP-friendly meta description on a word boundary. */
export function clampDescription(text: string, max = 158): string {
	const clean = text.replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const lastSpace = cut.lastIndexOf(' ');
	return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[,;:—–-]+$/, '')}…`;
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

/** Serialise JSON-LD safely for inline <script> injection. */
export function jsonLdScript(data: unknown): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</script>`;
}

export const organizationJsonLd = {
	'@context': 'https://schema.org',
	'@type': 'Organization',
	'@id': ORGANIZATION_ID,
	name: SITE_NAME,
	legalName: LEGAL_NAME,
	alternateName: ['Romy', 'GetRomy', 'Rōmy donor intelligence'],
	url: SITE_URL,
	logo: { '@type': 'ImageObject', url: LOGO_URL },
	image: DEFAULT_OG_IMAGE.url,
	description:
		'Rōmy is an AI donor intelligence and prospect research platform that helps small nonprofits find new major donors at a fraction of the cost of existing solutions.',
	knowsAbout: CORE_KEYWORDS,
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales',
		availableLanguage: 'English'
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteJsonLd = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	name: SITE_NAME,
	alternateName: 'Romy',
	url: SITE_URL,
	description: HOME_DESCRIPTION,
	inLanguage: 'en-US',
	publisher: { '@id': ORGANIZATION_ID }
};

export const softwareJsonLd = {
	'@context': 'https://schema.org',
	'@type': 'SoftwareApplication',
	'@id': SOFTWARE_ID,
	name: SITE_NAME,
	alternateName: 'Rōmy Donor Intelligence',
	url: APP_URL,
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Nonprofit prospect research and donor intelligence',
	operatingSystem: 'Web',
	description:
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
	audience: {
		'@type': 'Audience',
		audienceType:
			'Small nonprofits, development directors, major gift officers and prospect researchers'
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
	]
};
