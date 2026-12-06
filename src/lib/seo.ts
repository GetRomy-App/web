/**
 * Shared SEO / GEO helpers. One place for site identity, keyword targets,
 * meta-description trimming and JSON-LD builders so every route emits
 * consistent, non-conflicting metadata.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const ORG_NAME = 'GetRomy LLC';
export const APP_URL = 'https://intel.getromy.app';
export const TWITTER = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_OG_IMAGE_ALT =
	'Rōmy — AI prospect research and donor intelligence for small nonprofits';
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

/** Primary commercial keyword cluster the site competes for. */
export const CORE_KEYWORDS = [
	'prospect research',
	'AI prospect research',
	'donor prospect research',
	'donor intelligence',
	'wealth screening',
	'donor wealth screening',
	'major gift prospecting',
	'major donor prospecting',
	'fundraising software for small nonprofits',
	'nonprofit fundraising',
	'DonorSearch alternative',
	'iWave alternative',
	'WealthEngine alternative'
];

/** Topic clusters by post tag — feeds article:tag, JSON-LD keywords and `about`. */
export const TAG_TOPICS: Record<string, string[]> = {
	'Field Notes': [
		'donor stewardship',
		'major gift fundraising',
		'donor relationships',
		'development officer',
		'nonprofit fundraising'
	],
	Industry: [
		'nonprofit fundraising strategy',
		'major gifts',
		'prospect research',
		'donor retention',
		'development operations'
	],
	Research: [
		'AI prospect research',
		'AI benchmark',
		'nonprofit AI',
		'prospect research tools',
		'donor research accuracy'
	],
	Engineering: [
		'donor intelligence platform',
		'AI prospect research',
		'wealth screening',
		'nonprofit technology'
	],
	'Data Science': [
		'giving capacity',
		'wealth indicators',
		'wealth screening',
		'donor scoring',
		'prospect research'
	]
};

/** Short, keyword-led suffix per tag — used in <title> only when it fits. */
export const TAG_TITLE_SUFFIX: Record<string, string> = {
	'Field Notes': 'Fundraising Field Notes',
	Industry: 'Nonprofit Fundraising',
	Research: 'AI Prospect Research',
	Engineering: 'Donor Intelligence',
	'Data Science': 'Wealth Screening'
};

export function topicsForTag(tag: string): string[] {
	return TAG_TOPICS[tag] ?? ['nonprofit fundraising', 'prospect research'];
}

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Strip Markdown emphasis/links so excerpts read cleanly in snippets. */
export function plainText(input: string): string {
	return (input ?? '')
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
		.replace(/[*_`#>]+/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Trim to a SERP-friendly meta description (~155 chars), preferring a
 * sentence boundary, then a word boundary. Never changes the source copy —
 * the full excerpt still renders on the page.
 */
export function metaDescription(input: string, max = 158): string {
	const text = plainText(input);
	if (text.length <= max) return text;
	const slice = text.slice(0, max);
	const sentenceEnd = Math.max(
		slice.lastIndexOf('. '),
		slice.lastIndexOf('? '),
		slice.lastIndexOf('! ')
	);
	if (sentenceEnd > max * 0.55) return slice.slice(0, sentenceEnd + 1);
	const wordEnd = slice.lastIndexOf(' ');
	return slice.slice(0, wordEnd > 0 ? wordEnd : max).replace(/[,;:—–-]\s*$/, '') + '…';
}

/** Build a page <title>: "Primary | Rōmy", adding a keyword suffix only if it fits in ~65 chars. */
export function pageTitle(primary: string, keywordSuffix?: string, max = 65): string {
	const withKeyword = keywordSuffix ? `${primary} — ${keywordSuffix} | ${SITE_NAME}` : '';
	if (withKeyword && withKeyword.length <= max) return withKeyword;
	return `${primary} | ${SITE_NAME}`;
}

export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
}

export function wordCount(html: string): number {
	return plainText(html.replace(/<[^>]+>/g, ' '))
		.split(' ')
		.filter(Boolean).length;
}

/** Serialise JSON-LD safely for inline <script> (prevents `</script>` breakouts). */
export function jsonLdScript(data: unknown): string {
	const json = JSON.stringify(data)
		.replace(/</g, '\\u003c')
		.replace(/>/g, '\\u003e')
		.replace(/&/g, '\\u0026');
	return `<script type="application/ld+json">${json}</script>`;
}

export type Crumb = { name: string; path: string };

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
		'GetRomy LLC builds Rōmy, an AI prospect research and donor intelligence platform that helps small nonprofits find major donors at a fraction of the cost of enterprise wealth screening tools.',
	knowsAbout: [
		'Prospect research',
		'Donor intelligence',
		'Wealth screening',
		'Major gift fundraising',
		'Nonprofit fundraising',
		'Philanthropy',
		'Artificial intelligence'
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
	url: SITE_URL,
	name: SITE_NAME,
	alternateName: ['Romy', 'GetRomy', 'Rōmy Donor Intelligence'],
	description:
		'AI prospect research, wealth screening and donor intelligence for small nonprofits.',
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};
