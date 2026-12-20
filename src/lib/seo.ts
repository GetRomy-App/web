/**
 * Shared SEO / GEO helpers.
 *
 * One source of truth for the site URL, brand strings, default social image,
 * topical keywords and schema.org JSON-LD builders. Every page renders its
 * head through `$lib/components/Seo.svelte`, which uses these.
 */

export const SITE = 'https://getromy.app';
export const BRAND = 'Rōmy';
export const ORG_NAME = 'GetRomy LLC';
export const TWITTER = '@RomyFindsMoney';
export const DEFAULT_IMAGE = `${SITE}/og-image.jpg`;
export const DEFAULT_IMAGE_WIDTH = 1920;
export const DEFAULT_IMAGE_HEIGHT = 1080;
export const LOGO = `${SITE}/icon-logo.png`;

/** Stable @id anchors so every page's JSON-LD links into one entity graph. */
export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;
export const SOFTWARE_ID = `${SITE}/#software`;
export const BLOG_ID = `${SITE}/blog#blog`;

export const SITE_DESCRIPTION =
	'Rōmy is AI donor intelligence for small nonprofits: prospect research, wealth screening, giving history and affinity signals that help small development teams find and approach their next major donors, at a price built for small shops.';

/** Core commercial terms — the queries Rōmy wants to own. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'AI prospect research',
	'prospect research software',
	'donor research tool',
	'wealth screening for nonprofits',
	'major gift prospecting',
	'major donor research',
	'nonprofit fundraising software',
	'small nonprofit fundraising',
	'donor prospecting tool',
	'giving history research',
	'philanthropic capacity',
	'affordable wealth screening'
];

/** Topical keywords per blog tag — feeds `<meta keywords>`, `article:tag` and JSON-LD `keywords`/`about`. */
const TAG_KEYWORDS: Record<string, string[]> = {
	'Field Notes': [
		'major gift fundraising',
		'donor stewardship',
		'donor cultivation',
		'major gift officer',
		'donor relationships',
		'planned giving',
		'small nonprofit fundraising',
		'development director'
	],
	Industry: [
		'nonprofit fundraising strategy',
		'major gifts',
		'donor retention',
		'prospect research',
		'fundraising best practices',
		'nonprofit development',
		'small nonprofit fundraising'
	],
	Research: [
		'AI prospect research benchmark',
		'AI for nonprofits',
		'ChatGPT for fundraising',
		'Claude for fundraising',
		'AI donor research accuracy',
		'prospect research tools comparison'
	],
	'Data Science': [
		'wealth indicators',
		'wealth screening',
		'giving capacity',
		'philanthropic capacity rating',
		'donor data analysis'
	],
	Engineering: [
		'AI donor research',
		'donor intelligence platform',
		'prospect research automation',
		'nonprofit technology'
	]
};

const BASE_POST_KEYWORDS = ['nonprofit fundraising', 'donor research', 'Rōmy'];

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE + (path.startsWith('/') ? path : `/${path}`);
}

/** Keywords for a post, derived from its tag — no edits to post copy needed. */
export function postKeywords(tag: string): string[] {
	const topical = TAG_KEYWORDS[tag] ?? TAG_KEYWORDS.Industry;
	return dedupe([...topical, ...BASE_POST_KEYWORDS]);
}

function dedupe(list: string[]): string[] {
	const seen = new Set<string>();
	return list.filter((k) => {
		const key = k.toLowerCase();
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}

/** Normalise a frontmatter date (YYYY-MM-DD or ISO) to a full ISO-8601 string, or undefined. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
}

/**
 * Serialise JSON-LD for `{@html}` injection. Escapes `<` so a stray `</script>`
 * inside any string (titles, excerpts) can't break out of the tag.
 */
export function jsonLdScript(data: unknown): string {
	return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

// ── schema.org builders ──────────────────────────────────────────────────────

export function organizationSchema() {
	return {
		'@type': 'Organization',
		'@id': ORG_ID,
		name: ORG_NAME,
		alternateName: [BRAND, 'Romy', 'GetRomy'],
		url: SITE,
		logo: { '@type': 'ImageObject', url: LOGO },
		description: 'Donor intelligence platform for small nonprofits.',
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
		name: BRAND,
		alternateName: ['Romy', 'GetRomy'],
		url: SITE,
		description: SITE_DESCRIPTION,
		inLanguage: 'en-US',
		publisher: { '@id': ORG_ID }
	};
}

export function softwareSchema() {
	return {
		'@type': 'SoftwareApplication',
		'@id': SOFTWARE_ID,
		name: BRAND,
		alternateName: 'Romy',
		url: SITE,
		applicationCategory: 'BusinessApplication',
		applicationSubCategory: 'Nonprofit donor prospect research',
		operatingSystem: 'Web browser',
		description:
			'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
		image: DEFAULT_IMAGE,
		screenshot: `${SITE}/screenshot.png`,
		offers: {
			'@type': 'Offer',
			price: '0',
			priceCurrency: 'USD',
			availability: 'https://schema.org/InStock'
		},
		publisher: { '@id': ORG_ID },
		audience: {
			'@type': 'Audience',
			audienceType: 'Small nonprofit development and fundraising teams'
		},
		keywords: CORE_KEYWORDS.join(', '),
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
	title: string;
	description: string;
	path: string;
	date: string;
	tag: string;
	wordCount?: number;
	section?: string;
	isPartOf?: string;
}

export function articleSchema(a: ArticleInput) {
	const url = absoluteUrl(a.path);
	const published = isoDate(a.date);
	const keywords = postKeywords(a.tag);
	return {
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		headline: a.title.length > 110 ? a.title.slice(0, 107) + '…' : a.title,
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
		author: { '@type': 'Organization', '@id': ORG_ID, name: BRAND, url: SITE },
		publisher: { '@id': ORG_ID },
		isPartOf: a.isPartOf ? { '@id': a.isPartOf } : { '@id': WEBSITE_ID },
		articleSection: a.section ?? a.tag,
		keywords: keywords.join(', '),
		about: keywords.slice(0, 4).map((k) => ({ '@type': 'Thing', name: k })),
		inLanguage: 'en-US',
		isAccessibleForFree: true,
		...(a.wordCount ? { wordCount: a.wordCount } : {})
	};
}

/** Wrap a list of nodes in a single @graph document. */
export function graph(...nodes: object[]) {
	return { '@context': 'https://schema.org', '@graph': nodes };
}
