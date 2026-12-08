/**
 * Single source of truth for SEO / GEO metadata.
 *
 * Every page renders its own <Seo> block (title, description, canonical, Open Graph,
 * Twitter, JSON-LD). The root layout only emits site-wide tags, so no page inherits
 * another page's canonical or title.
 */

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
export const BLOG_ID = `${SITE_URL}/blog#blog`;

/** Core topical keywords the whole site should rank for. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'donor prospecting software',
	'wealth screening',
	'nonprofit wealth screening',
	'major gift fundraising',
	'major donor prospecting',
	'nonprofit fundraising software',
	'small nonprofit fundraising',
	'donor research tool',
	'giving history',
	'philanthropic capacity',
	'fundraising AI',
	'development office tools'
];

/** Extra keywords per post tag, merged with the core set on article pages. */
const TAG_KEYWORDS: Record<string, string[]> = {
	'Field Notes': [
		'major gift officer',
		'donor stewardship',
		'donor relationships',
		'donor retention',
		'nonprofit development',
		'fundraising advice'
	],
	Industry: [
		'nonprofit industry',
		'fundraising strategy',
		'wealth screening alternatives',
		'nonprofit CRM',
		'fundraising trends'
	],
	Research: [
		'AI benchmark',
		'prospect research benchmark',
		'AI for nonprofits',
		'ChatGPT for fundraising',
		'Claude for fundraising'
	],
	'Data Science': ['wealth indicators', 'donor data', 'predictive fundraising', 'donor analytics'],
	Engineering: ['AI engineering', 'donor intelligence platform', 'LLM research agent']
};

export function keywordsFor(tag?: string, extra: string[] = []): string {
	const set = new Set<string>([
		...extra,
		...(tag ? (TAG_KEYWORDS[tag] ?? []) : []),
		...CORE_KEYWORDS
	]);
	return [...set].join(', ');
}

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** ISO-8601 with timezone, which is what Google wants for article dates. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	if (isNaN(d.getTime())) return undefined;
	return d.toISOString();
}

/** Trim to a search-snippet-friendly length on a word boundary. */
export function clampDescription(text: string, max = 160): string {
	const clean = text.replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const lastSpace = cut.lastIndexOf(' ');
	return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[,;:—–-]+$/, '')}…`;
}

/** Plain-text helpers used for word counts and llms-full.txt. */
export function stripHtml(html: string): string {
	return html
		.replace(/<[^>]+>/g, ' ')
		.replace(/&nbsp;/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/\s+/g, ' ')
		.trim();
}

export function wordCount(html: string): number {
	const text = stripHtml(html);
	return text ? text.split(' ').length : 0;
}

export function readingMinutes(words: number): number {
	return Math.max(1, Math.round(words / 230));
}

export function organizationSchema() {
	return {
		'@type': 'Organization',
		'@id': ORG_ID,
		name: ORG_NAME,
		alternateName: [SITE_NAME, 'GetRomy'],
		url: SITE_URL,
		logo: { '@type': 'ImageObject', url: LOGO_URL },
		description:
			'GetRomy LLC builds Rōmy, an AI donor intelligence and prospect research platform for small nonprofits.',
		contactPoint: {
			'@type': 'ContactPoint',
			email: 'solomon@getromy.app',
			contactType: 'sales'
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
		alternateName: ['GetRomy', 'Rōmy donor intelligence'],
		description:
			'Rōmy is AI donor intelligence for small nonprofits: prospect research, wealth screening, and giving history to find new major donors.',
		inLanguage: 'en-US',
		publisher: { '@id': ORG_ID }
	};
}

export function softwareSchema() {
	return {
		'@type': 'SoftwareApplication',
		'@id': SOFTWARE_ID,
		name: SITE_NAME,
		alternateName: 'Rōmy donor intelligence',
		url: SITE_URL,
		applicationCategory: 'BusinessApplication',
		applicationSubCategory: 'Nonprofit prospect research and donor intelligence',
		operatingSystem: 'Web, macOS, Windows, Linux',
		description:
			'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
		image: DEFAULT_OG_IMAGE,
		screenshot: `${SITE_URL}/screenshot.png`,
		audience: {
			'@type': 'Audience',
			audienceType:
				'Small nonprofits, development directors, major gift officers, prospect researchers'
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
			'Actionable donor profiles',
			'No enterprise contracts required'
		]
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
	title: string;
	description: string;
	date: string;
	tag: string;
	words: number;
	section: 'Blog' | 'Labs';
	type?: 'BlogPosting' | 'Article' | 'ScholarlyArticle';
}

export function articleSchema(a: ArticleInput) {
	const url = absoluteUrl(a.path);
	const published = isoDate(a.date);
	return {
		'@type': a.type ?? 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		url,
		headline: a.title.length > 110 ? a.title.slice(0, 109) + '…' : a.title,
		name: a.title,
		description: a.description,
		image: [DEFAULT_OG_IMAGE],
		datePublished: published,
		dateModified: published,
		inLanguage: 'en-US',
		articleSection: a.tag || a.section,
		keywords: keywordsFor(a.tag),
		wordCount: a.words,
		timeRequired: `PT${readingMinutes(a.words)}M`,
		author: { '@id': ORG_ID },
		publisher: { '@id': ORG_ID },
		isPartOf: a.section === 'Blog' ? { '@id': BLOG_ID } : { '@id': WEBSITE_ID },
		about: [
			{ '@type': 'Thing', name: 'Nonprofit fundraising' },
			{ '@type': 'Thing', name: 'Major gift prospect research' }
		]
	};
}

/** Wrap a list of nodes in a single @graph so they cross-reference cleanly. */
export function graph(...nodes: object[]) {
	return { '@context': 'https://schema.org', '@graph': nodes };
}

/** Safe for embedding inside <script type="application/ld+json">. */
export function jsonLd(data: object): string {
	return JSON.stringify(data).replace(/</g, '\\u003c');
}
