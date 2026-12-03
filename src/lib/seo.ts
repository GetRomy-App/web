/**
 * Shared SEO / GEO helpers: site constants, meta-description trimming and
 * schema.org JSON-LD builders. Every page renders its head through
 * `$lib/components/Seo.svelte`, which uses these.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const BRAND_SUFFIX = ' | Rōmy';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;

export const DEFAULT_OG_IMAGE = {
	url: `${SITE_URL}/og-image.jpg`,
	width: 1920,
	height: 1080,
	alt: 'Rōmy — AI donor intelligence and prospect research for small nonprofits'
};

/** Core topical keywords the whole site is built around. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'major donor prospecting',
	'wealth screening',
	'donor research software',
	'nonprofit fundraising software',
	'major gift fundraising',
	'small nonprofit fundraising',
	'fundraising AI'
];

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Strip markdown emphasis / HTML and collapse whitespace. */
export function plainText(text: string): string {
	return text
		.replace(/<[^>]+>/g, '')
		.replace(/[*_`]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Trim text to a search-snippet-sized meta description (≤ max chars),
 * breaking on a sentence or word boundary.
 */
export function metaDescription(text: string, max = 158): string {
	const clean = plainText(text);
	if (clean.length <= max) return clean;
	const slice = clean.slice(0, max);
	const sentenceEnd = Math.max(
		slice.lastIndexOf('. '),
		slice.lastIndexOf('? '),
		slice.lastIndexOf('! ')
	);
	if (sentenceEnd > max * 0.55) return slice.slice(0, sentenceEnd + 1);
	const wordEnd = slice.lastIndexOf(' ');
	return slice.slice(0, wordEnd > 0 ? wordEnd : max).replace(/[\s,;:—–-]+$/, '') + '…';
}

export function toIsoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}

/** Serialise JSON-LD safely for inline <script> injection. */
export function jsonLdScript(data: unknown): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</script>`;
}

// ---------------------------------------------------------------------------
// schema.org builders
// ---------------------------------------------------------------------------

export function organizationSchema() {
	return {
		'@type': 'Organization',
		'@id': ORG_ID,
		name: 'Rōmy',
		legalName: 'GetRomy LLC',
		alternateName: ['GetRomy', 'Rōmy Donor Intelligence'],
		url: SITE_URL,
		logo: {
			'@type': 'ImageObject',
			url: `${SITE_URL}/icon-logo.png`,
			width: 256,
			height: 256
		},
		image: DEFAULT_OG_IMAGE.url,
		description:
			'Rōmy is an AI donor intelligence and prospect research platform that helps small nonprofits find new major donors at a fraction of the cost of enterprise wealth screening tools.',
		knowsAbout: [
			'Donor intelligence',
			'Prospect research',
			'Wealth screening',
			'Major gift fundraising',
			'Planned giving',
			'Donor stewardship',
			'Nonprofit fundraising',
			'Artificial intelligence for nonprofits'
		],
		contactPoint: {
			'@type': 'ContactPoint',
			email: 'solomon@getromy.app',
			contactType: 'sales',
			availableLanguage: 'English'
		},
		sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
	};
}

export function websiteSchema() {
	return {
		'@type': 'WebSite',
		'@id': WEBSITE_ID,
		url: SITE_URL,
		name: 'Rōmy',
		alternateName: 'Rōmy — Donor Intelligence for Small Nonprofits',
		description:
			'AI donor intelligence, prospect research and major-gift fundraising insight for small nonprofits.',
		inLanguage: 'en-US',
		publisher: { '@id': ORG_ID }
	};
}

export function softwareSchema() {
	return {
		'@type': 'SoftwareApplication',
		'@id': SOFTWARE_ID,
		name: 'Rōmy',
		alternateName: 'Rōmy Donor Intelligence',
		url: SITE_URL,
		installUrl: 'https://intel.getromy.app',
		applicationCategory: 'BusinessApplication',
		applicationSubCategory: 'Nonprofit prospect research and donor intelligence',
		operatingSystem: 'Web browser',
		image: DEFAULT_OG_IMAGE.url,
		screenshot: `${SITE_URL}/screenshot.png`,
		description:
			'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals, distilled into actionable donor profiles.',
		audience: {
			'@type': 'Audience',
			audienceType:
				'Small nonprofits, development directors, major gift officers, prospect researchers, executive directors'
		},
		offers: {
			'@type': 'Offer',
			price: '0',
			priceCurrency: 'USD',
			availability: 'https://schema.org/InStock'
		},
		publisher: { '@id': ORG_ID },
		featureList: [
			'AI-powered donor prospect research',
			'Wealth indicator screening',
			'Giving history analysis',
			'Affinity signal detection',
			'Actionable donor profiles with outreach angles',
			'No enterprise contracts or per-seat licensing'
		],
		keywords: CORE_KEYWORDS.join(', ')
	};
}

export interface Crumb {
	name: string;
	path: string;
}

export function breadcrumbSchema(crumbs: Crumb[]) {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: crumbs.map((c, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: c.name,
			item: absoluteUrl(c.path)
		}))
	};
}

export interface ArticleInput {
	path: string;
	headline: string;
	description: string;
	datePublished?: string;
	dateModified?: string;
	section?: string;
	keywords?: string[];
	wordCount?: number;
	type?: 'BlogPosting' | 'TechArticle' | 'ScholarlyArticle';
	about?: string[];
}

export function articleSchema(a: ArticleInput) {
	const url = absoluteUrl(a.path);
	return {
		'@type': a.type ?? 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		url,
		headline: a.headline.slice(0, 110),
		description: a.description,
		image: [DEFAULT_OG_IMAGE.url],
		datePublished: toIsoDate(a.datePublished),
		dateModified: toIsoDate(a.dateModified ?? a.datePublished),
		articleSection: a.section,
		keywords: a.keywords?.length ? a.keywords.join(', ') : undefined,
		about: a.about?.map((name) => ({ '@type': 'Thing', name })),
		wordCount: a.wordCount,
		inLanguage: 'en-US',
		isAccessibleForFree: true,
		author: { '@id': ORG_ID },
		publisher: { '@id': ORG_ID },
		isPartOf: { '@id': WEBSITE_ID }
	};
}

export function graph(...nodes: object[]) {
	return { '@context': 'https://schema.org', '@graph': nodes };
}

/** Split a comma-separated keyword string into a de-duplicated list. */
export function keywordList(...sources: (string | string[] | undefined)[]): string[] {
	const seen = new Set<string>();
	const out: string[] = [];
	for (const src of sources) {
		if (!src) continue;
		const parts = Array.isArray(src) ? src : src.split(',');
		for (const raw of parts) {
			const k = raw.trim();
			const key = k.toLowerCase();
			if (!k || seen.has(key)) continue;
			seen.add(key);
			out.push(k);
		}
	}
	return out;
}

const TAG_KEYWORDS: Record<string, string[]> = {
	'Field Notes': [
		'major gift fundraising',
		'donor stewardship',
		'donor relationships',
		'small nonprofit fundraising'
	],
	Industry: [
		'nonprofit fundraising',
		'prospect research',
		'donor intelligence',
		'major donor prospecting'
	],
	Research: [
		'AI prospect research',
		'donor research benchmark',
		'AI for nonprofits',
		'prospect research tools'
	],
	'Data Science': [
		'donor data',
		'fundraising analytics',
		'AI prospect research',
		'donor intelligence'
	],
	Engineering: [
		'donor intelligence platform',
		'AI prospect research',
		'fundraising AI',
		'nonprofit technology'
	]
};

interface PostLike {
	title: string;
	excerpt: string;
	tag: string;
	seo_title?: string;
	seo_description?: string;
	keywords?: string[];
}

/** Resolve the <title>, meta description and keyword list for a post. */
export function postSeo(post: PostLike) {
	const title = post.seo_title?.trim() || post.title;
	const description = post.seo_description?.trim() || metaDescription(post.excerpt);
	const keywords = keywordList(post.keywords, TAG_KEYWORDS[post.tag], [
		'Rōmy',
		'donor intelligence'
	]).slice(0, 12);
	return { title, description, keywords };
}
