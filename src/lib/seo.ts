/**
 * Shared SEO / GEO constants and JSON-LD builders.
 *
 * Every page renders its own <Seo> head (title, description, canonical, Open Graph,
 * Twitter, JSON-LD). The root layout only carries site-wide tags, so pages never
 * emit duplicate or conflicting canonicals.
 */

export const SITE = 'https://getromy.app';
export const BRAND = 'Rōmy';
export const LEGAL_NAME = 'GetRomy LLC';
export const TWITTER = '@RomyFindsMoney';
export const LOGO = `${SITE}/icon-logo.png`;
export const OG_IMAGE = {
	url: `${SITE}/og-image.jpg`,
	width: 1920,
	height: 1080,
	alt: 'Rōmy — AI donor intelligence and prospect research for small nonprofits'
};

export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;
export const APP_ID = `${SITE}/#software`;

/** Head-term keywords the whole site competes on. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'wealth screening',
	'donor research tool',
	'major gift fundraising',
	'nonprofit fundraising software',
	'small nonprofit fundraising',
	'donor prospecting',
	'wealth screening alternative'
];

export type JsonLd = Record<string, unknown>;

/** Serialise JSON-LD safely for inline <script> (no `</script>` breakouts). */
export function jsonLdScript(data: JsonLd | JsonLd[]): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</script>`;
}

export function absolute(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE + (path.startsWith('/') ? path : `/${path}`);
}

/** YYYY-MM-DD → full ISO date (keeps already-full ISO strings). */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
}

export function organizationLd(): JsonLd {
	return {
		'@type': 'Organization',
		'@id': ORG_ID,
		name: BRAND,
		legalName: LEGAL_NAME,
		alternateName: ['GetRomy', 'Rōmy Donor Intelligence'],
		url: SITE,
		logo: { '@type': 'ImageObject', url: LOGO, width: 256, height: 256 },
		image: OG_IMAGE.url,
		description:
			'Rōmy is an AI donor intelligence and prospect research platform that helps small nonprofits find and qualify major donors at a fraction of the cost of enterprise wealth screening tools.',
		knowsAbout: [
			'Prospect research',
			'Donor intelligence',
			'Wealth screening',
			'Major gift fundraising',
			'Planned giving',
			'Donor stewardship',
			'Nonprofit fundraising',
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

export function websiteLd(): JsonLd {
	return {
		'@type': 'WebSite',
		'@id': WEBSITE_ID,
		url: SITE,
		name: BRAND,
		description: 'AI donor intelligence and prospect research for small nonprofits.',
		inLanguage: 'en-US',
		publisher: { '@id': ORG_ID }
	};
}

export function softwareLd(): JsonLd {
	return {
		'@type': 'SoftwareApplication',
		'@id': APP_ID,
		name: BRAND,
		alternateName: 'Rōmy Donor Intelligence',
		url: SITE,
		installUrl: 'https://intel.getromy.app',
		applicationCategory: 'BusinessApplication',
		applicationSubCategory: 'Nonprofit prospect research and wealth screening',
		operatingSystem: 'Web browser (macOS, Windows, Linux)',
		image: OG_IMAGE.url,
		screenshot: `${SITE}/screenshot.png`,
		description:
			'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals, distilled into actionable donor profiles.',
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
			'Giving capacity estimates',
			'Connection points and outreach angles',
			'Actionable donor profiles',
			'No enterprise contracts or per-seat licensing'
		]
	};
}

export interface Crumb {
	name: string;
	path: string;
}

export function breadcrumbLd(crumbs: Crumb[]): JsonLd {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: crumbs.map((c, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: c.name,
			item: absolute(c.path)
		}))
	};
}

export interface ArticleInput {
	path: string;
	headline: string;
	description: string;
	datePublished: string;
	dateModified?: string;
	section?: string;
	keywords?: string;
	wordCount?: number;
	isPartOf?: { name: string; path: string };
}

export function articleLd(a: ArticleInput): JsonLd {
	const url = absolute(a.path);
	return {
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		url,
		headline: a.headline.slice(0, 110),
		description: a.description,
		image: [OG_IMAGE.url],
		datePublished: isoDate(a.datePublished),
		dateModified: isoDate(a.dateModified || a.datePublished),
		author: { '@id': ORG_ID },
		publisher: { '@id': ORG_ID },
		articleSection: a.section || undefined,
		keywords: a.keywords || undefined,
		wordCount: a.wordCount,
		inLanguage: 'en-US',
		isAccessibleForFree: true,
		isPartOf: a.isPartOf
			? { '@type': 'Blog', name: a.isPartOf.name, url: absolute(a.isPartOf.path) }
			: { '@id': WEBSITE_ID }
	};
}

/** Wraps nodes in a single @graph document. */
export function graph(...nodes: JsonLd[]): JsonLd {
	return { '@context': 'https://schema.org', '@graph': nodes };
}

/** "Post title | Rōmy", trimmed so the brand isn't truncated in SERPs when possible. */
export function pageTitle(title: string, suffix = BRAND): string {
	return `${title} | ${suffix}`;
}

/** Canonical path for a post: benchmark posts live under /labs/blog. */
export function postPath(p: { slug: string; has_benchmarks: boolean }): string {
	return p.has_benchmarks ? `/labs/blog/${p.slug}` : `/blog/${p.slug}`;
}

export function xmlEscape(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}
