/**
 * Site-wide SEO / GEO constants and helpers.
 *
 * Every page renders its own <Seo /> head block — the root layout only carries
 * truly global tags (favicons, theme colour, site-level JSON-LD). Keeping
 * per-page tags out of the layout is what prevents duplicate canonicals and
 * descriptions on child routes.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const ORG_NAME = 'GetRomy LLC';
export const TWITTER = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_OG_IMAGE_ALT = 'Rōmy — donor intelligence for small nonprofits';
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

/** Core topical keywords the site should be associated with. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'prospect research software',
	'AI prospect research',
	'wealth screening',
	'wealth screening software for small nonprofits',
	'major gift prospecting',
	'major donor research',
	'donor research tool',
	'nonprofit fundraising software',
	'small nonprofit fundraising',
	'donor discovery',
	'giving history',
	'philanthropic capacity',
	'affordable alternative to DonorSearch, iWave and WealthEngine'
];

/** Extra keywords per blog tag — appended to the post's own topical terms. */
const TAG_KEYWORDS: Record<string, string[]> = {
	'Field Notes': [
		'donor stewardship',
		'major gift officer',
		'donor relationships',
		'relationship-based fundraising',
		'nonprofit development work'
	],
	Engineering: ['AI donor research', 'donor intelligence engine', 'prospect research cost'],
	Research: ['fundraising research', 'donor behavior', 'nonprofit benchmarks'],
	'Data Science': ['donor data', 'predictive fundraising', 'wealth indicators'],
	Industry: ['nonprofit industry', 'small nonprofit fundraising gap', 'fundraising strategy']
};

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Collapse whitespace and trim to a SERP-friendly length on a word boundary. */
export function metaDescription(text: string, max = 160): string {
	const clean = (text ?? '').replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const lastSpace = cut.lastIndexOf(' ');
	return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[\s,;:—–-]+$/, '')}…`;
}

/** ISO-8601 date (YYYY-MM-DD) or undefined. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}

export function postKeywords(title: string, tag: string): string {
	return [...(TAG_KEYWORDS[tag] ?? []), ...CORE_KEYWORDS.slice(0, 8), tag.toLowerCase()]
		.filter((v, i, a) => v && a.indexOf(v) === i)
		.join(', ');
}

export function readingMinutes(words: number): number {
	return Math.max(1, Math.round(words / 230));
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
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

export const organizationLd = {
	'@context': 'https://schema.org',
	'@type': 'Organization',
	'@id': ORG_ID,
	name: ORG_NAME,
	alternateName: ['Rōmy', 'Romy', 'GetRomy'],
	url: SITE_URL,
	logo: { '@type': 'ImageObject', url: LOGO_URL },
	image: DEFAULT_OG_IMAGE,
	description:
		'GetRomy LLC builds Rōmy, an AI donor intelligence and prospect research platform for small nonprofits.',
	knowsAbout: [
		'Prospect research',
		'Donor intelligence',
		'Wealth screening',
		'Major gift fundraising',
		'Nonprofit fundraising',
		'Planned giving',
		'Donor stewardship'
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
	url: SITE_URL,
	name: SITE_NAME,
	alternateName: ['Romy', 'GetRomy', 'Rōmy donor intelligence'],
	description: 'Donor intelligence and AI prospect research for small nonprofits.',
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

interface PostLike {
	slug: string;
	title: string;
	date: string;
	updated?: string;
	excerpt: string;
	tag: string;
	seo_title?: string;
	seo_description?: string;
	keywords?: string;
	wordCount?: number;
}

/** schema.org BlogPosting for a post at `path`. */
export function blogPostingLd(post: PostLike, path: string, isPartOf = BLOG_ID) {
	const url = absoluteUrl(path);
	const published = isoDate(post.date);
	const modified = isoDate(post.updated) ?? published;
	const keywords = post.keywords || postKeywords(post.title, post.tag);
	return {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		url,
		headline: post.title.slice(0, 110),
		alternativeHeadline: post.seo_title || undefined,
		description: metaDescription(post.seo_description || post.excerpt, 300),
		abstract: post.excerpt.replace(/\s+/g, ' ').trim() || undefined,
		image: { '@type': 'ImageObject', url: DEFAULT_OG_IMAGE, width: 1920, height: 1080 },
		datePublished: published,
		dateModified: modified,
		author: { '@type': 'Organization', '@id': ORG_ID, name: ORG_NAME, url: SITE_URL },
		publisher: {
			'@type': 'Organization',
			'@id': ORG_ID,
			name: ORG_NAME,
			logo: { '@type': 'ImageObject', url: LOGO_URL }
		},
		isPartOf: { '@id': isPartOf },
		articleSection: post.tag || undefined,
		keywords,
		wordCount: post.wordCount || undefined,
		timeRequired: post.wordCount ? `PT${readingMinutes(post.wordCount)}M` : undefined,
		inLanguage: 'en-US',
		isAccessibleForFree: true,
		about: [
			{ '@type': 'Thing', name: 'Nonprofit fundraising' },
			{ '@type': 'Thing', name: 'Major gift fundraising' }
		]
	};
}
