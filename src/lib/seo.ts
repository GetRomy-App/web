/**
 * Shared SEO / GEO constants and JSON-LD builders.
 *
 * Every page renders its own <Seo /> (src/lib/components/Seo.svelte) so that each URL
 * gets exactly one <title>, one description and one canonical. The root layout only
 * carries tags that are truly site-wide (favicons, theme colour, Organization/WebSite
 * structured data).
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const LEGAL_NAME = 'GetRomy LLC';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og.png`;
export const DEFAULT_OG_IMAGE_ALT =
	'Rōmy — donor intelligence and AI prospect research for small nonprofits';

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

/** Core topical keywords the whole site competes on. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research software',
	'AI prospect research',
	'wealth screening for nonprofits',
	'donor research tool',
	'major gift fundraising',
	'small nonprofit fundraising',
	'nonprofit fundraising software',
	'donor prospecting',
	'giving capacity',
	'philanthropy research',
	'affordable wealth screening'
];

/** Topical keywords per blog tag, merged into each post's keyword list. */
export const TAG_KEYWORDS: Record<string, string[]> = {
	'Field Notes': ['fundraising advice', 'donor stewardship', 'donor relationships', 'major gifts'],
	Industry: [
		'nonprofit fundraising trends',
		'prospect research',
		'wealth screening',
		'major gifts'
	],
	Research: ['AI benchmark', 'AI prospect research', 'nonprofit AI', 'donor research accuracy'],
	Engineering: ['donor intelligence engine', 'AI prospect research', 'wealth screening cost'],
	'Data Science': ['giving capacity scoring', 'wealth indicators', 'philanthropic propensity']
};

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Normalise a frontmatter date (YYYY-MM-DD or ISO) to a full ISO 8601 string. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
}

/** Lower-cased, de-duplicated keyword list (first occurrence wins, order preserved). */
export function mergeKeywords(...lists: (string[] | undefined)[]): string[] {
	const seen = new Set<string>();
	const out: string[] = [];
	for (const list of lists) {
		for (const raw of list ?? []) {
			const k = raw.trim().toLowerCase();
			if (!k || seen.has(k)) continue;
			seen.add(k);
			out.push(k);
		}
	}
	return out;
}

/** Keep a meta description inside Google's ~160-char snippet window, cutting on a word. */
export function clampDescription(text: string, max = 160): string {
	const clean = text.replace(/\s+/g, ' ').replace(/[*_`]/g, '').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—–-]+$/, '') + '…';
}

export function organizationLd() {
	return {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		'@id': ORG_ID,
		name: LEGAL_NAME,
		alternateName: ['Rōmy', 'Romy', 'GetRomy'],
		url: SITE_URL,
		logo: {
			'@type': 'ImageObject',
			url: `${SITE_URL}/web-app-manifest-512x512.png`,
			width: 512,
			height: 512
		},
		image: DEFAULT_OG_IMAGE,
		description:
			'Rōmy is a donor intelligence and AI prospect research platform that helps small nonprofits find new major donors at a fraction of the cost of enterprise wealth screening.',
		knowsAbout: [
			'Prospect research',
			'Wealth screening',
			'Donor intelligence',
			'Major gift fundraising',
			'Nonprofit fundraising',
			'Planned giving',
			'Donor stewardship',
			'Philanthropy'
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

export function websiteLd() {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		'@id': WEBSITE_ID,
		name: SITE_NAME,
		alternateName: ['Romy', 'GetRomy', 'getromy.app'],
		url: SITE_URL,
		inLanguage: 'en-US',
		publisher: { '@id': ORG_ID }
	};
}

export function softwareLd() {
	return {
		'@context': 'https://schema.org',
		'@type': 'SoftwareApplication',
		'@id': SOFTWARE_ID,
		name: SITE_NAME,
		alternateName: 'Rōmy Donor Intelligence',
		url: SITE_URL,
		applicationCategory: 'BusinessApplication',
		applicationSubCategory: 'Nonprofit prospect research and wealth screening',
		operatingSystem: 'Web',
		image: DEFAULT_OG_IMAGE,
		screenshot: `${SITE_URL}/screenshot.png`,
		description:
			'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
		audience: {
			'@type': 'BusinessAudience',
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

export interface ArticleInput {
	path: string;
	headline: string;
	description: string;
	datePublished?: string;
	dateModified?: string;
	section?: string;
	keywords?: string[];
	wordCount?: number;
	image?: string;
	type?: 'BlogPosting' | 'TechArticle' | 'Article';
	isPartOf?: string;
}

export function articleLd(a: ArticleInput) {
	const url = absoluteUrl(a.path);
	return {
		'@context': 'https://schema.org',
		'@type': a.type ?? 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		url,
		headline: a.headline.slice(0, 110),
		description: a.description,
		image: [a.image ?? DEFAULT_OG_IMAGE],
		datePublished: isoDate(a.datePublished),
		dateModified: isoDate(a.dateModified ?? a.datePublished),
		author: { '@type': 'Organization', '@id': ORG_ID, name: SITE_NAME, url: SITE_URL },
		publisher: { '@id': ORG_ID },
		isPartOf: a.isPartOf ? { '@id': a.isPartOf } : { '@id': WEBSITE_ID },
		articleSection: a.section,
		keywords: a.keywords?.join(', '),
		wordCount: a.wordCount,
		inLanguage: 'en-US',
		isAccessibleForFree: true
	};
}

/** Serialise JSON-LD safely for inline <script> (no `</script>` breakouts). */
export function ldScript(data: unknown): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</script>`;
}
