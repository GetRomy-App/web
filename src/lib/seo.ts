/**
 * Shared SEO / GEO helpers: canonical URLs, default social image, and
 * schema.org JSON-LD builders. Keep brand spelled "Rōmy" (with macron).
 */

export const SITE = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const ORG_NAME = 'GetRomy LLC';
export const TWITTER = '@RomyFindsMoney';
export const DEFAULT_IMAGE = `${SITE}/og-image.jpg`;
export const DEFAULT_IMAGE_WIDTH = 1920;
export const DEFAULT_IMAGE_HEIGHT = 1080;
export const LOGO = `${SITE}/icon-logo.png`;

export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;
export const SOFTWARE_ID = `${SITE}/#software`;

/** Core topical keywords the site should be associated with. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'major gift fundraising',
	'major donor prospecting',
	'wealth screening',
	'wealth screening alternative',
	'donor research software',
	'nonprofit fundraising software',
	'fundraising for small nonprofits',
	'donor cultivation',
	'donor stewardship',
	'planned giving',
	'nonprofit development office'
];

/** Extra keywords per post tag, used for meta keywords and schema `keywords`. */
const TAG_KEYWORDS: Record<string, string[]> = {
	'Field Notes': [
		'major gift fundraising',
		'donor relationships',
		'donor cultivation',
		'donor stewardship',
		'major gift officer',
		'nonprofit fundraising stories'
	],
	Research: [
		'AI prospect research benchmark',
		'AI for nonprofits',
		'ChatGPT vs Claude vs Gemini for fundraising',
		'prospect research accuracy'
	],
	Engineering: ['donor intelligence platform', 'AI donor research', 'nonprofit technology'],
	'Data Science': ['wealth indicators', 'giving capacity', 'donor data analysis'],
	Industry: [
		'nonprofit fundraising trends',
		'major donor prospecting',
		'small nonprofit fundraising'
	]
};

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE + (path.startsWith('/') ? path : `/${path}`);
}

export function postKeywords(tag: string): string[] {
	const extra = TAG_KEYWORDS[tag] ?? [];
	return Array.from(
		new Set([...extra, 'donor intelligence', 'prospect research', 'nonprofit fundraising'])
	);
}

/** Trim to a search-snippet-friendly length (~155 chars) on a word boundary. */
export function metaDescription(text: string, max = 158): string {
	const clean = text.replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const lastSpace = cut.lastIndexOf(' ');
	return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[\s,;:—–-]+$/, '')}…`;
}

/** ISO 8601 date-time for a YYYY-MM-DD frontmatter date (or undefined). */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	if (isNaN(d.getTime())) return undefined;
	return d.toISOString();
}

/** Serialise JSON-LD safely for inlining inside a <script> tag. */
export function jsonLd(data: unknown): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</script>`;
}

export const organizationSchema = {
	'@type': 'Organization',
	'@id': ORG_ID,
	name: ORG_NAME,
	alternateName: ['Rōmy', 'Romy', 'GetRomy'],
	url: SITE,
	logo: {
		'@type': 'ImageObject',
		url: LOGO,
		width: 256,
		height: 256
	},
	description:
		'Rōmy is an AI donor intelligence and prospect research platform built for small nonprofits.',
	knowsAbout: [
		'Prospect research',
		'Donor intelligence',
		'Major gift fundraising',
		'Wealth screening',
		'Planned giving',
		'Nonprofit fundraising'
	],
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales'
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteSchema = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	name: SITE_NAME,
	alternateName: ['Romy', 'GetRomy'],
	url: SITE,
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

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

export interface ArticleInput {
	title: string;
	description: string;
	path: string;
	date: string;
	tag: string;
	wordCount?: number;
	type?: 'BlogPosting' | 'TechArticle';
	sectionName: string;
	sectionPath: string;
}

export function articleSchema(a: ArticleInput) {
	const url = absoluteUrl(a.path);
	const published = isoDate(a.date);
	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': a.type ?? 'BlogPosting',
				'@id': `${url}#article`,
				headline: a.title.length > 110 ? `${a.title.slice(0, 107)}…` : a.title,
				name: a.title,
				description: a.description,
				url,
				mainEntityOfPage: { '@type': 'WebPage', '@id': url },
				image: {
					'@type': 'ImageObject',
					url: DEFAULT_IMAGE,
					width: DEFAULT_IMAGE_WIDTH,
					height: DEFAULT_IMAGE_HEIGHT
				},
				datePublished: published,
				dateModified: published,
				articleSection: a.tag,
				keywords: postKeywords(a.tag).join(', '),
				wordCount: a.wordCount,
				inLanguage: 'en-US',
				isAccessibleForFree: true,
				author: { '@id': ORG_ID },
				publisher: { '@id': ORG_ID },
				isPartOf: { '@id': WEBSITE_ID },
				about: [
					{ '@type': 'Thing', name: 'Major gift fundraising' },
					{ '@type': 'Thing', name: 'Prospect research' }
				]
			},
			breadcrumbSchema([
				{ name: 'Home', path: '/' },
				{ name: a.sectionName, path: a.sectionPath },
				{ name: a.title, path: a.path }
			]),
			organizationSchema,
			websiteSchema
		]
	};
}

const TAG_TITLE_SUFFIX: Record<string, string> = {
	'Field Notes': 'Major Gift Fundraising',
	Research: 'AI Prospect Research',
	Engineering: 'Donor Intelligence',
	'Data Science': 'Prospect Research',
	Industry: 'Nonprofit Fundraising'
};

/**
 * Build a <title> for a post: adds a topical keyword suffix when it fits in
 * ~65 characters (what Google typically shows), otherwise falls back to the brand.
 */
export function postTitle(title: string, tag: string, brand = 'Rōmy'): string {
	const suffix = TAG_TITLE_SUFFIX[tag];
	if (suffix) {
		const full = `${title} | ${suffix} — ${brand}`;
		if (full.length <= 65) return full;
	}
	const short = `${title} — ${brand}`;
	return short;
}
