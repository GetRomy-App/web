/**
 * Site-wide SEO / GEO constants and helpers.
 *
 * Every page renders its own <Seo /> block (src/lib/components/Seo.svelte) so that
 * each URL gets exactly one <title>, description, canonical, Open Graph and Twitter
 * set. The root layout only carries truly global tags (favicons, manifest, feeds,
 * Organization + WebSite JSON-LD).
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const BRAND_SUFFIX = ' — Rōmy';
export const LEGAL_NAME = 'GetRomy LLC';
export const APP_URL = 'https://intel.getromy.app';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_OG_IMAGE_WIDTH = 1920;
export const DEFAULT_OG_IMAGE_HEIGHT = 1080;
export const DEFAULT_OG_IMAGE_ALT =
	'Rōmy — AI donor intelligence and prospect research for small nonprofits';
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

export const HOME_TITLE = 'Rōmy — AI Donor Intelligence & Prospect Research for Small Nonprofits';
export const HOME_DESCRIPTION =
	'Rōmy is AI donor intelligence for small nonprofits: prospect research, wealth screening, giving history and affinity signals to find major donors at a fraction of the cost.';

/** Core topical keywords the whole site competes for. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'wealth screening',
	'donor research software',
	'major donor prospecting',
	'nonprofit fundraising software',
	'small nonprofit fundraising',
	'giving capacity',
	'wealth screening alternative',
	'donor prospecting tool',
	'major gift fundraising',
	'philanthropy research',
	'AI for nonprofits'
];

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Add the brand suffix unless the title already names the brand. */
export function withBrand(title: string): string {
	return title.includes('Rōmy') ? title : `${title}${BRAND_SUFFIX}`;
}

/**
 * Trim text to a SERP-safe meta description (≤ max chars), cutting on a word
 * boundary and adding an ellipsis when shortened.
 */
export function metaDescription(text: string, max = 158): string {
	const clean = text.replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const lastSpace = cut.lastIndexOf(' ');
	return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[\s,;:—–-]+$/, '')}…`;
}

/** Normalise a frontmatter date to full ISO 8601 (or undefined). */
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

export interface Crumb {
	name: string;
	path: string;
}

export function breadcrumbLd(crumbs: Crumb[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: crumbs.map((c, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: c.name,
			item: absoluteUrl(c.path)
		}))
	};
}

export const organizationLd = {
	'@context': 'https://schema.org',
	'@type': 'Organization',
	'@id': ORG_ID,
	name: SITE_NAME,
	legalName: LEGAL_NAME,
	alternateName: ['GetRomy', 'Rōmy Donor Intelligence'],
	url: SITE_URL,
	logo: {
		'@type': 'ImageObject',
		url: LOGO_URL
	},
	image: DEFAULT_OG_IMAGE,
	description:
		'Rōmy is an AI donor intelligence and prospect research platform built for small nonprofits.',
	knowsAbout: [
		'Donor prospect research',
		'Wealth screening',
		'Major gift fundraising',
		'Planned giving',
		'Donor retention',
		'Nonprofit fundraising',
		'Philanthropy',
		'Giving capacity analysis',
		'AI for nonprofits'
	],
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales',
		availableLanguage: ['English']
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteLd = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	name: SITE_NAME,
	alternateName: 'Rōmy Donor Intelligence',
	url: SITE_URL,
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};
