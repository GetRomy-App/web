/**
 * Shared SEO / GEO constants and helpers.
 *
 * Every page sets its own <title>, description, canonical and Open Graph tags;
 * the root layout only emits site-wide tags (favicons, theme colour, Organization
 * and WebSite JSON-LD). Keep page-specific tags out of +layout.svelte, or every
 * route inherits the homepage canonical.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const LEGAL_NAME = 'GetRomy LLC';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;

/** 1200×630 social card. */
export const OG_IMAGE = {
	url: `${SITE_URL}/og-romy.png`,
	width: 1200,
	height: 630,
	alt: 'Rōmy — donor intelligence and AI prospect research for small nonprofits'
};

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

/** Core topics the site wants to be known for, reused across pages. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'donor prospecting software',
	'wealth screening',
	'major gift fundraising',
	'major donor identification',
	'nonprofit fundraising software',
	'small nonprofit fundraising',
	'donor research tool',
	'giving capacity',
	'philanthropic history',
	'affordable wealth screening',
	'fundraising AI'
];

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Title with brand suffix, avoiding a double suffix. */
export function pageTitle(title: string): string {
	return /Rōmy\s*$/.test(title) ? title : `${title} | ${SITE_NAME}`;
}

/** Trim text to a meta-description length on a word boundary. */
export function clip(text: string, max = 158): string {
	const clean = text.replace(/\*+/g, '').replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—–-]\s*$/, '') + '…';
}

/** YYYY-MM-DD → full ISO date-time (UTC) for schema.org / Open Graph. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
}

/** Serialise JSON-LD safely for inline <script> injection. */
export function jsonLd(data: unknown): string {
	const json = JSON.stringify(data)
		.replace(/</g, '\\u003c')
		.replace(/>/g, '\\u003e')
		.replace(/&/g, '\\u0026');
	return `<script type="application/ld+json">${json}</script>`;
}

export const organizationLd = {
	'@type': 'Organization',
	'@id': ORG_ID,
	name: SITE_NAME,
	legalName: LEGAL_NAME,
	alternateName: 'GetRomy',
	url: SITE_URL,
	logo: {
		'@type': 'ImageObject',
		url: LOGO_URL
	},
	image: OG_IMAGE.url,
	description:
		'Rōmy is a donor intelligence platform that helps small nonprofits find new major donors with AI-powered prospect research, at a fraction of the cost of enterprise wealth screening.',
	knowsAbout: CORE_KEYWORDS,
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales',
		availableLanguage: 'English'
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteLd = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	url: SITE_URL,
	name: SITE_NAME,
	alternateName: 'Rōmy Donor Intelligence',
	description: 'Donor intelligence and AI prospect research for small nonprofits.',
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

export function breadcrumbLd(items: { name: string; path: string }[]) {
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
