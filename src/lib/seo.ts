/**
 * Shared SEO / GEO constants and helpers.
 *
 * Every page renders its own <Seo /> (src/lib/components/Seo.svelte) so that each URL
 * gets exactly one title, description, canonical and set of social tags. The root
 * layout only emits site-wide tags (favicons, Organization / WebSite JSON-LD).
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const BRAND_SUFFIX = ' | Rōmy';
export const ORG_NAME = 'GetRomy LLC';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_OG_IMAGE_ALT =
	'Rōmy — donor intelligence and AI prospect research for small nonprofits';
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;
export const APP_URL = 'https://intel.getromy.app';

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

/** Core topics the site wants to be found and cited for. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'wealth screening',
	'donor research software',
	'major gift fundraising',
	'nonprofit fundraising software',
	'small nonprofit fundraising',
	'donor prospecting',
	'major donor identification'
];

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/**
 * Trim text to a search-snippet-friendly length, cutting at a sentence or word
 * boundary rather than mid-word. Does not alter text that already fits.
 */
export function clampDescription(text: string, max = 158): string {
	const clean = text.replace(/\s+/g, ' ').replace(/[*_`]/g, '').trim();
	if (clean.length <= max) return clean;
	const slice = clean.slice(0, max);
	const sentenceEnd = Math.max(
		slice.lastIndexOf('. '),
		slice.lastIndexOf('? '),
		slice.lastIndexOf('! ')
	);
	if (sentenceEnd > max * 0.6) return slice.slice(0, sentenceEnd + 1);
	const wordEnd = slice.lastIndexOf(' ');
	return slice.slice(0, wordEnd > 0 ? wordEnd : max).replace(/[\s,;:—–-]+$/, '') + '…';
}

/** ISO-8601 date-time from a frontmatter date, or undefined if unparseable. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
}

/** Serialise JSON-LD safely for inline <script> embedding. */
export function jsonLdScript(data: unknown): string {
	const json = JSON.stringify(data)
		.replace(/</g, '\\u003c')
		.replace(/>/g, '\\u003e')
		.replace(/&/g, '\\u0026');
	return `<script type="application/ld+json">${json}</script>`;
}

export const organizationLd = {
	'@type': 'Organization',
	'@id': ORG_ID,
	name: ORG_NAME,
	alternateName: [SITE_NAME, 'Romy', 'GetRomy'],
	url: SITE_URL,
	logo: { '@type': 'ImageObject', url: LOGO_URL },
	description:
		'GetRomy LLC builds Rōmy, an AI donor intelligence and prospect research platform that helps small nonprofits find and research new major donors.',
	knowsAbout: CORE_KEYWORDS,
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
	name: SITE_NAME,
	alternateName: ['Romy', 'GetRomy'],
	url: SITE_URL,
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

export const softwareLd = {
	'@type': 'SoftwareApplication',
	'@id': SOFTWARE_ID,
	name: SITE_NAME,
	alternateName: 'Romy',
	url: SITE_URL,
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Donor intelligence and prospect research software',
	operatingSystem: 'Web',
	description:
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
	image: DEFAULT_OG_IMAGE,
	screenshot: `${SITE_URL}/screenshot.png`,
	offers: {
		'@type': 'Offer',
		price: '0',
		priceCurrency: 'USD',
		availability: 'https://schema.org/InStock'
	},
	audience: {
		'@type': 'Audience',
		audienceType:
			'Small nonprofits, development directors, major gift officers, prospect researchers'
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

export interface Crumb {
	name: string;
	path: string;
}

export function breadcrumbLd(crumbs: Crumb[]) {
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
	headline?: string;
	description: string;
	path: string;
	date: string;
	modified?: string;
	section?: string;
	keywords?: string[];
	wordCount?: number;
	type?: 'BlogPosting' | 'Article' | 'ScholarlyArticle';
}

export function articleLd(a: ArticleInput) {
	const url = absoluteUrl(a.path);
	return {
		'@type': a.type ?? 'BlogPosting',
		'@id': `${url}#article`,
		headline: (a.headline ?? a.title).slice(0, 110),
		name: a.title,
		description: a.description,
		url,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		datePublished: isoDate(a.date),
		dateModified: isoDate(a.modified ?? a.date),
		inLanguage: 'en-US',
		image: [DEFAULT_OG_IMAGE],
		author: { '@id': ORG_ID },
		publisher: { '@id': ORG_ID },
		isPartOf: a.type === 'BlogPosting' || !a.type ? { '@id': BLOG_ID } : { '@id': WEBSITE_ID },
		about: { '@id': SOFTWARE_ID },
		articleSection: a.section || undefined,
		keywords: a.keywords?.length ? a.keywords.join(', ') : undefined,
		wordCount: a.wordCount
	};
}

/** Wrap one or more JSON-LD nodes into a single @graph document. */
export function graph(...nodes: unknown[]) {
	return { '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) };
}
