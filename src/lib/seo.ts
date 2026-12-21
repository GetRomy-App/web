/** Site-wide SEO constants and structured-data builders. */

/**
 * Canonical origin. Must be the host that actually serves pages: the bare
 * getromy.app domain redirects to www, so canonicals have to use www. If the
 * redirect is ever reversed, change it here and in static/robots.txt.
 */
export const SITE_URL = 'https://www.getromy.app';
export const SITE_NAME = 'Rōmy';
export const BRAND_SUFFIX = ' — Rōmy';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_OG_IMAGE_ALT =
	'Rōmy — AI donor intelligence and prospect research for small nonprofits';
export const TWITTER_HANDLE = '@RomyFindsMoney';

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'donor prospecting software',
	'wealth screening',
	'major gift fundraising',
	'small nonprofit fundraising',
	'nonprofit fundraising software'
];

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Serialise JSON-LD safely for inline <script> injection. */
export function jsonLdScript(data: unknown): string {
	const json = JSON.stringify(data)
		.replace(/</g, '\\u003c')
		.replace(/>/g, '\\u003e')
		.replace(/&/g, '\\u0026');
	return `<script type="application/ld+json">${json}</script>`;
}

/** ISO-8601 date (YYYY-MM-DD) or undefined. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}

export const organizationLd = {
	'@type': 'Organization',
	'@id': ORGANIZATION_ID,
	name: 'Rōmy',
	legalName: 'GetRomy LLC',
	alternateName: ['Romy', 'GetRomy', 'Rōmy Donor Intelligence'],
	url: SITE_URL,
	logo: {
		'@type': 'ImageObject',
		url: `${SITE_URL}/icon-logo.png`
	},
	image: DEFAULT_OG_IMAGE,
	description:
		'Rōmy is an AI donor intelligence and prospect research platform that helps small nonprofits find new major donors.',
	knowsAbout: [
		'Prospect research',
		'Donor intelligence',
		'Wealth screening',
		'Major gift fundraising',
		'Donor stewardship',
		'Planned giving',
		'Nonprofit fundraising',
		'AI for nonprofits'
	],
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales'
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteLd = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	url: SITE_URL,
	name: 'Rōmy',
	alternateName: 'Romy',
	description: 'AI donor intelligence and prospect research for small nonprofits.',
	inLanguage: 'en-US',
	publisher: { '@id': ORGANIZATION_ID }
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

/** Wrap one or more nodes in a single @graph document. */
export function graph(...nodes: object[]) {
	return { '@context': 'https://schema.org', '@graph': nodes };
}
