/**
 * Site-wide SEO / GEO helpers.
 *
 * Everything that ends up in <head> (title, description, canonical, Open Graph,
 * Twitter, JSON-LD) goes through `Seo.svelte`, which reads its defaults from here.
 * Keep the root layout free of page-specific tags — otherwise every page ships
 * two <title>s and two canonicals.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const ORG_NAME = 'GetRomy LLC';
export const TWITTER_HANDLE = '@RomyFindsMoney';
export const APP_URL = 'https://intel.getromy.app';
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;

export const DEFAULT_OG_IMAGE = {
	url: `${SITE_URL}/og-romy.jpg`,
	width: 1200,
	height: 630,
	alt: 'Rōmy — donor intelligence and AI prospect research for small nonprofits'
};

export const DEFAULT_TITLE =
	'Rōmy — AI Donor Intelligence & Prospect Research for Small Nonprofits';

export const DEFAULT_DESCRIPTION =
	'Rōmy is AI donor intelligence for small nonprofits: prospect research, wealth screening, giving history and affinity signals in one donor profile — at a fraction of the cost of enterprise tools.';

/** Core topics the whole site is built around (used for keywords + `knowsAbout`). */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'wealth screening',
	'donor research software',
	'major gift fundraising',
	'major donor prospecting',
	'nonprofit fundraising software',
	'fundraising for small nonprofits',
	'giving capacity',
	'philanthropic history',
	'donor stewardship',
	'planned giving'
];

/** Topic keywords per blog tag, merged into each post's meta keywords. */
const TAG_KEYWORDS: Record<string, string[]> = {
	'Field Notes': [
		'major gift fundraising',
		'donor stewardship',
		'donor relationships',
		'development officer',
		'nonprofit fundraising stories'
	],
	Industry: [
		'nonprofit fundraising',
		'major gifts',
		'prospect research',
		'development office',
		'donor intelligence'
	],
	Research: ['AI benchmark', 'AI prospect research', 'nonprofit AI', 'donor research'],
	'Data Science': ['wealth indicators', 'giving capacity', 'wealth screening', 'donor scoring'],
	Engineering: ['donor intelligence engine', 'AI prospect research', 'wealth screening cost']
};

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Strip markdown emphasis / stray whitespace so frontmatter reads cleanly in a SERP. */
export function plainText(text: string): string {
	return text
		.replace(/<[^>]+>/g, '')
		.replace(/[*_`]+/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Trim text to a search-snippet-friendly length (Google shows ~155–160 chars).
 * Prefers ending on a sentence, then on a word boundary.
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

export function postKeywords(tag: string, extra: string[] = []): string {
	const set = new Set<string>([
		...extra,
		...(TAG_KEYWORDS[tag] ?? []),
		'Rōmy',
		'donor intelligence'
	]);
	return [...set].join(', ');
}

/** Title tag for a blog post: keep it under ~65 chars where we can. */
export function postTitle(title: string, section: 'Blog' | 'Labs', tag?: string): string {
	const label = section === 'Labs' ? 'Rōmy Labs' : 'Rōmy';
	const topical =
		section === 'Blog' && tag === 'Field Notes'
			? `${title} — Fundraising Field Notes | ${label}`
			: section === 'Blog'
				? `${title} | ${label} Blog`
				: `${title} | ${label}`;
	if (topical.length <= 70) return topical;
	return `${title} | ${label}`;
}

/** Append the brand to a hand-written SEO title when it still fits a SERP line. */
export function withBrand(title: string, label = 'Rōmy'): string {
	if (title.includes('Rōmy')) return title;
	const branded = `${title} | ${label}`;
	return branded.length <= 70 ? branded : title;
}

/** Serialize JSON-LD safely for inline <script> (no `</script>` breakouts). */
export function jsonLd(data: unknown): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</script>`;
}

export const organizationSchema = {
	'@type': 'Organization',
	'@id': ORGANIZATION_ID,
	name: ORG_NAME,
	alternateName: ['Rōmy', 'Romy', 'GetRomy'],
	url: SITE_URL,
	logo: {
		'@type': 'ImageObject',
		url: LOGO_URL
	},
	description:
		'GetRomy LLC builds Rōmy, an AI donor intelligence and prospect research platform for small nonprofits.',
	knowsAbout: CORE_KEYWORDS,
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales',
		availableLanguage: ['English']
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteSchema = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	url: SITE_URL,
	name: SITE_NAME,
	alternateName: ['Romy', 'GetRomy'],
	description: DEFAULT_DESCRIPTION,
	inLanguage: 'en-US',
	publisher: { '@id': ORGANIZATION_ID }
};

export const softwareSchema = {
	'@type': 'SoftwareApplication',
	'@id': SOFTWARE_ID,
	name: SITE_NAME,
	alternateName: 'Romy',
	url: SITE_URL,
	installUrl: APP_URL,
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Donor intelligence and prospect research',
	operatingSystem: 'Web browser (macOS, Windows, Linux)',
	description:
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
	image: DEFAULT_OG_IMAGE.url,
	screenshot: `${SITE_URL}/screenshot.webp`,
	audience: {
		'@type': 'Audience',
		audienceType:
			'Small nonprofits, development officers, major gift officers and prospect researchers'
	},
	offers: {
		'@type': 'Offer',
		price: '0',
		priceCurrency: 'USD',
		availability: 'https://schema.org/InStock'
	},
	publisher: { '@id': ORGANIZATION_ID },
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

/** Wrap one or more schema nodes in a single @graph document. */
export function graph(...nodes: object[]) {
	return { '@context': 'https://schema.org', '@graph': nodes };
}
