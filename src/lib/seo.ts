/**
 * Central SEO / GEO configuration.
 *
 * Every page renders its <head> through `$lib/components/seo/Seo.svelte`, which pulls the
 * defaults and JSON-LD builders from here. Keep brand copy as "Rōmy" (macron) everywhere a
 * person can read it; the un-accented "Romy" only appears in `alternateName` so search engines
 * and AI answer engines can match people who type the name without the macron.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const APP_URL = 'https://intel.getromy.app';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-romy.jpg`;
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

export const DEFAULT_TITLE = 'Rōmy — AI Donor Prospect Research for Small Nonprofits';
export const DEFAULT_DESCRIPTION =
	'Rōmy is AI donor intelligence for small nonprofits: prospect research, wealth indicators, giving history, and affinity signals that help you find new major donors at a fraction of the cost.';

/** Core topical keywords the whole site is trying to rank for. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'donor prospect research software',
	'wealth screening',
	'wealth screening for small nonprofits',
	'major gift fundraising',
	'major donor prospecting',
	'nonprofit fundraising software',
	'donor research tool',
	'giving history',
	'philanthropic capacity',
	'affordable wealth screening',
	'small nonprofit fundraising'
];

export const SAME_AS = ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App'];

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/** Trim a description to a Google-snippet-friendly length on a word boundary. */
export function clampDescription(text: string, max = 158): string {
	const clean = text
		.replace(/\*+/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const lastSpace = cut.lastIndexOf(' ');
	return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[\s,;:—–-]+$/, '')}…`;
}

/** Normalise any frontmatter date to full ISO 8601 (what schema.org / OG expect). */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
}

export function splitKeywords(value: string | string[] | undefined): string[] {
	if (!value) return [];
	const list = Array.isArray(value) ? value : value.split(',');
	return list.map((k) => k.trim()).filter(Boolean);
}

export const organizationSchema = {
	'@type': 'Organization',
	'@id': ORG_ID,
	name: 'Rōmy',
	legalName: 'GetRomy LLC',
	alternateName: ['Romy', 'GetRomy', 'Rōmy Donor Intelligence'],
	url: SITE_URL,
	logo: { '@type': 'ImageObject', url: LOGO_URL },
	image: DEFAULT_OG_IMAGE,
	description:
		'Rōmy builds AI donor intelligence and prospect research software for small nonprofits.',
	slogan: 'Donor intelligence, reimagined.',
	knowsAbout: [
		'Prospect research',
		'Donor intelligence',
		'Wealth screening',
		'Major gift fundraising',
		'Planned giving',
		'Donor stewardship',
		'Nonprofit fundraising',
		'Philanthropy',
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
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	url: SITE_URL,
	name: 'Rōmy',
	alternateName: ['Romy', 'GetRomy'],
	description: DEFAULT_DESCRIPTION,
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

export const softwareSchema = {
	'@type': 'SoftwareApplication',
	'@id': SOFTWARE_ID,
	name: 'Rōmy',
	alternateName: 'Romy',
	url: SITE_URL,
	installUrl: APP_URL,
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Donor prospect research and wealth screening',
	operatingSystem: 'Web browser (macOS, Windows, Linux)',
	description:
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
	image: DEFAULT_OG_IMAGE,
	screenshot: `${SITE_URL}/screenshot.png`,
	audience: {
		'@type': 'Audience',
		audienceType: 'Small nonprofits, development directors, major gift officers, prospect researchers'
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
	],
	keywords: CORE_KEYWORDS.join(', ')
};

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
	image?: string;
	isPartOfPath?: string;
	type?: 'BlogPosting' | 'Article' | 'TechArticle';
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
		image: [a.image ?? DEFAULT_OG_IMAGE],
		datePublished: isoDate(a.datePublished),
		dateModified: isoDate(a.dateModified ?? a.datePublished),
		inLanguage: 'en-US',
		articleSection: a.section,
		keywords: a.keywords?.length ? a.keywords.join(', ') : undefined,
		wordCount: a.wordCount,
		timeRequired: a.wordCount ? `PT${Math.max(1, Math.round(a.wordCount / 230))}M` : undefined,
		author: { '@id': ORG_ID },
		publisher: { '@id': ORG_ID },
		isPartOf: a.isPartOfPath ? { '@id': `${absoluteUrl(a.isPartOfPath)}#blog` } : undefined,
		about: { '@id': SOFTWARE_ID }
	};
}

/** Wrap one or more schema nodes into a single JSON-LD @graph. */
export function graph(...nodes: object[]) {
	return { '@context': 'https://schema.org', '@graph': nodes };
}

/** Serialise JSON-LD safely for inline <script> (no premature </script>). */
export function jsonLdScript(data: object): string {
	const json = JSON.stringify(data, (_k, v) => (v === undefined ? undefined : v)).replace(
		/</g,
		'\\u003c'
	);
	return `<script type="application/ld+json">${json}</script>`;
}
