/**
 * Shared SEO / GEO helpers: site constants, meta-description shaping and
 * JSON-LD builders. Every page renders its head through `Seo.svelte`, which
 * uses these so canonical URLs, Open Graph and structured data stay consistent.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const ORG_NAME = 'GetRomy LLC';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_OG_IMAGE_WIDTH = 1920;
export const DEFAULT_OG_IMAGE_HEIGHT = 1080;
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;
export const SAME_AS = ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App'];

/** Core topical keywords the whole site is positioned on. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'wealth screening',
	'major donor prospecting',
	'nonprofit fundraising software',
	'donor research tool',
	'small nonprofit fundraising',
	'major gift fundraising',
	'donor discovery'
];

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Strip markdown emphasis and collapse whitespace. */
export function plainText(value: string): string {
	return value
		.replace(/[*_`]+/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Shape any text into a search-snippet-friendly description (≤ max chars),
 * cutting at a sentence or word boundary rather than mid-word.
 */
export function metaDescription(value: string, max = 158): string {
	const text = plainText(value);
	if (text.length <= max) return text;
	const slice = text.slice(0, max - 1);
	const sentenceEnd = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('? '));
	if (sentenceEnd > max * 0.6) return slice.slice(0, sentenceEnd + 1);
	const wordEnd = slice.lastIndexOf(' ');
	return slice.slice(0, wordEnd > 0 ? wordEnd : slice.length).replace(/[,;:—–-]+$/, '') + '…';
}

/** Normalise a frontmatter date to full ISO-8601 (what schema.org and OG expect). */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	if (isNaN(d.getTime())) return undefined;
	return d.toISOString();
}

/** Serialise JSON-LD safely for inlining inside a <script> tag. */
export function jsonLdScript(data: unknown): string {
	const json = JSON.stringify(data)
		.replace(/</g, '\\u003c')
		.replace(/>/g, '\\u003e')
		.replace(/&/g, '\\u0026');
	return `<script type="application/ld+json">${json}</script>`;
}

export const organizationSchema = {
	'@context': 'https://schema.org',
	'@type': 'Organization',
	'@id': ORGANIZATION_ID,
	name: ORG_NAME,
	alternateName: [SITE_NAME, 'Romy', 'GetRomy'],
	url: SITE_URL,
	logo: {
		'@type': 'ImageObject',
		url: LOGO_URL
	},
	description:
		'GetRomy LLC builds Rōmy, an AI donor intelligence and prospect research platform that helps small nonprofits find new major donors.',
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
		contactType: 'sales',
		availableLanguage: 'English'
	},
	sameAs: SAME_AS
};

export const websiteSchema = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	name: SITE_NAME,
	alternateName: ['Romy', 'GetRomy'],
	url: SITE_URL,
	inLanguage: 'en-US',
	publisher: { '@id': ORGANIZATION_ID }
};

export function breadcrumbSchema(items: { name: string; path: string }[]) {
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

export interface ArticleInput {
	path: string;
	headline: string;
	description: string;
	date: string;
	section?: string;
	keywords?: string[];
	wordCount?: number;
	type?: 'BlogPosting' | 'TechArticle';
}

export function articleSchema(a: ArticleInput) {
	const url = absoluteUrl(a.path);
	const published = isoDate(a.date);
	return {
		'@context': 'https://schema.org',
		'@type': a.type ?? 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		url,
		headline: a.headline.slice(0, 110),
		description: a.description,
		image: [DEFAULT_OG_IMAGE],
		datePublished: published,
		dateModified: published,
		inLanguage: 'en-US',
		articleSection: a.section || undefined,
		keywords: a.keywords?.length ? a.keywords.join(', ') : undefined,
		wordCount: a.wordCount || undefined,
		author: { '@id': ORGANIZATION_ID, '@type': 'Organization', name: ORG_NAME, url: SITE_URL },
		publisher: { '@id': ORGANIZATION_ID },
		isPartOf: { '@id': WEBSITE_ID },
		about: [
			{ '@type': 'Thing', name: 'Nonprofit fundraising' },
			{ '@type': 'Thing', name: 'Major gift fundraising' }
		]
	};
}

/** Count words in rendered HTML (for Article.wordCount). */
export function countWords(html: string): number {
	const text = html.replace(/<[^>]+>/g, ' ').trim();
	return text ? text.split(/\s+/).length : 0;
}
