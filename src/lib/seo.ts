/**
 * Central SEO / GEO constants and helpers.
 *
 * Every page renders its <head> metadata through `$lib/components/Seo.svelte`, which reads from
 * here. Keeping one source of truth avoids the duplicate / conflicting canonical, title, and
 * og:* tags that appear when a layout and a page both write them.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const ORG_NAME = 'GetRomy LLC';
export const TWITTER = '@RomyFindsMoney';
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og/default.jpg`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/** Core topics we want to be associated with. Used as fallbacks for keyword meta. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'prospect research software',
	'wealth screening',
	'major gift prospecting',
	'donor research tool',
	'AI prospect research',
	'small nonprofit fundraising',
	'nonprofit fundraising software',
	'major donor identification'
];

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Append the brand once, keeping it out of titles that already mention it. */
export function withBrand(title: string, suffix = SITE_NAME): string {
	return title.includes(SITE_NAME) ? title : `${title} | ${suffix}`;
}

/** Trim to a sentence-ish boundary under `max` characters, for meta descriptions. */
export function clampDescription(text: string, max = 158): string {
	const clean = text.replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const sentence = cut.lastIndexOf('. ');
	if (sentence > max * 0.6) return cut.slice(0, sentence + 1);
	return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—–-]+$/, '') + '…';
}

/** Normalise a frontmatter date (YYYY-MM-DD) to a full ISO-8601 timestamp. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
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
	name: ORG_NAME,
	alternateName: [SITE_NAME, 'Romy', 'GetRomy'],
	url: SITE_URL,
	logo: { '@type': 'ImageObject', url: LOGO_URL },
	description:
		'GetRomy LLC builds Rōmy, an AI donor intelligence and prospect research platform for small nonprofits.',
	knowsAbout: [
		'Prospect research',
		'Donor intelligence',
		'Wealth screening',
		'Major gift fundraising',
		'Nonprofit fundraising',
		'Donor stewardship',
		'Planned giving'
	],
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales'
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteLd = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	name: SITE_NAME,
	alternateName: ['Romy', 'GetRomy'],
	url: SITE_URL,
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

/** Serialise JSON-LD safely for inline <script> (no `</script>` breakouts). */
export function jsonLdScript(data: unknown): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</script>`;
}
