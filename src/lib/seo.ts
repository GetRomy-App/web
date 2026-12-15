// Shared SEO / GEO helpers: site constants, meta-description trimming,
// and schema.org JSON-LD builders used across pages.

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const ORG_NAME = 'GetRomy LLC';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_OG_IMAGE_ALT =
	'Rōmy — AI donor intelligence and prospect research for small nonprofits';
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;

/** Core topics Rōmy wants to be associated with (used for `keywords`/`about`/`knowsAbout`). */
export const CORE_TOPICS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'wealth screening',
	'major gift fundraising',
	'major donor prospecting',
	'nonprofit fundraising',
	'small nonprofit fundraising',
	'donor research software',
	'giving history',
	'philanthropic capacity',
	'donor retention',
	'planned giving',
	'nonprofit CRM'
];

/** Absolute URL for a site path. */
export function absoluteUrl(pathname: string): string {
	if (/^https?:\/\//.test(pathname)) return pathname;
	return SITE_URL + (pathname.startsWith('/') ? pathname : `/${pathname}`);
}

/**
 * Trim long copy into a search-snippet-sized description (≈155 chars),
 * cutting on a word boundary and ending with an ellipsis.
 */
export function metaDescription(text: string, max = 158): string {
	const clean = (text ?? '').replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const lastSpace = cut.lastIndexOf(' ');
	return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[\s,;:—–-]+$/, '')}…`;
}

/** ISO-8601 date (YYYY-MM-DD) or undefined if unparseable. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}

/** Per-tag keyword clusters for blog posts. */
const TAG_KEYWORDS: Record<string, string[]> = {
	'Field Notes': [
		'major gift fundraising',
		'donor stewardship',
		'donor relationships',
		'major gifts officer',
		'donor retention',
		'nonprofit development'
	],
	Industry: [
		'nonprofit fundraising strategy',
		'prospect research',
		'wealth screening',
		'major donor prospecting',
		'fundraising software'
	],
	Research: [
		'AI prospect research benchmark',
		'AI for nonprofits',
		'donor research AI comparison',
		'PIF-Bench'
	],
	Engineering: ['donor intelligence platform', 'AI donor research', 'nonprofit technology'],
	'Data Science': ['wealth indicators', 'donor data analysis', 'philanthropic capacity']
};

export function postKeywords(tag: string): string {
	const set = new Set<string>([
		...(TAG_KEYWORDS[tag] ?? []),
		'donor intelligence',
		'prospect research',
		'small nonprofit fundraising',
		'Rōmy'
	]);
	return [...set].join(', ');
}

export function organizationSchema() {
	return {
		'@type': 'Organization',
		'@id': ORG_ID,
		name: ORG_NAME,
		alternateName: ['Rōmy', 'Romy', 'GetRomy'],
		url: SITE_URL,
		logo: {
			'@type': 'ImageObject',
			url: LOGO_URL,
			width: 256,
			height: 256
		},
		image: DEFAULT_OG_IMAGE,
		description:
			'GetRomy LLC builds Rōmy, an AI donor intelligence and prospect research platform for small nonprofits.',
		knowsAbout: CORE_TOPICS,
		contactPoint: {
			'@type': 'ContactPoint',
			email: 'solomon@getromy.app',
			contactType: 'sales',
			availableLanguage: ['English']
		},
		sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
	};
}

export function websiteSchema() {
	return {
		'@type': 'WebSite',
		'@id': WEBSITE_ID,
		url: SITE_URL,
		name: SITE_NAME,
		alternateName: ['Romy', 'GetRomy', 'Rōmy donor intelligence'],
		description:
			'Rōmy is AI donor intelligence for small nonprofits: prospect research, wealth indicators, and giving history at a fraction of the cost.',
		inLanguage: 'en-US',
		publisher: { '@id': ORG_ID }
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

/** Wrap one or more schema nodes into a single JSON-LD graph document. */
export function jsonLdGraph(...nodes: object[]): string {
	// Escape `<` so the payload can never close the surrounding <script> tag.
	return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(
		/</g,
		'\\u003c'
	);
}
