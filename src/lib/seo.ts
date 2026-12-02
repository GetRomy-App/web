/**
 * Central SEO / GEO (generative-engine optimisation) config and helpers.
 *
 * Every page renders its own <Seo> block (see $lib/components/Seo.svelte), so
 * there is exactly one title, description, canonical and og:url per page. The
 * root layout only emits sitewide tags (favicons, theme colour, Organization /
 * WebSite JSON-LD) — never page-specific ones.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const LEGAL_NAME = 'GetRomy LLC';
export const TWITTER = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = {
	url: `${SITE_URL}/og-image.jpg`,
	width: 1920,
	height: 1080,
	alt: 'Rōmy — AI donor intelligence and prospect research for small nonprofits'
};

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

/** Core topical keywords the whole site is built around. */
export const CORE_KEYWORDS = [
	'donor intelligence',
	'prospect research',
	'AI prospect research',
	'donor prospecting software',
	'wealth screening',
	'major gift fundraising',
	'nonprofit fundraising software',
	'small nonprofit fundraising',
	'donor research tool',
	'affordable wealth screening'
];

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Brand-suffixed <title>. Avoids doubling the brand when it's already present. */
export function pageTitle(title: string, suffix = SITE_NAME): string {
	if (title.includes(SITE_NAME)) return title;
	return `${title} | ${suffix}`;
}

/** Trim prose to a search-snippet-sized description, breaking on a word boundary. */
export function metaDescription(text: string, max = 158): string {
	const clean = text
		.replace(/[*_`#>]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	const lastSpace = cut.lastIndexOf(' ');
	return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[\s,;:—–-]+$/, '')}…`;
}

/** YYYY-MM-DD → full ISO-8601 for schema.org / article:* meta. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	if (isNaN(d.getTime())) return undefined;
	return d.toISOString();
}

/** Serialise JSON-LD safely for inline <script> injection. */
export function jsonLd(data: unknown): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</script>`;
}

export const organizationSchema = {
	'@type': 'Organization',
	'@id': ORG_ID,
	name: LEGAL_NAME,
	alternateName: [SITE_NAME, 'GetRomy'],
	url: SITE_URL,
	logo: {
		'@type': 'ImageObject',
		url: `${SITE_URL}/icon-logo.png`,
		width: 256,
		height: 256
	},
	description:
		'GetRomy LLC builds Rōmy, an AI donor intelligence and prospect research platform that helps small nonprofits find new major donors at a fraction of the cost of enterprise wealth screening tools.',
	knowsAbout: [
		'Prospect research',
		'Donor intelligence',
		'Wealth screening',
		'Major gift fundraising',
		'Nonprofit fundraising',
		'Planned giving',
		'Donor stewardship',
		'AI for nonprofits'
	],
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales',
		availableLanguage: 'English'
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteSchema = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	url: SITE_URL,
	name: SITE_NAME,
	alternateName: ['Rōmy Donor Intelligence', 'GetRomy'],
	description:
		'Rōmy is AI-powered donor intelligence for small nonprofits: prospect research, wealth indicators, and giving history at a price built for small teams.',
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

export const softwareSchema = {
	'@type': 'SoftwareApplication',
	'@id': SOFTWARE_ID,
	name: SITE_NAME,
	alternateName: 'Rōmy Donor Intelligence',
	url: SITE_URL,
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Nonprofit prospect research and donor intelligence',
	operatingSystem: 'Web browser (macOS, Windows, Linux)',
	description:
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals, distilled into actionable donor profiles.',
	image: DEFAULT_OG_IMAGE.url,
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
		'Actionable donor profiles with connection points, giving capacity and outreach angles',
		'No enterprise contracts or per-seat licensing'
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

/** Wrap one or more schema nodes in a single @graph document. */
export function graph(...nodes: unknown[]) {
	return { '@context': 'https://schema.org', '@graph': nodes };
}

export interface ArticleInput {
	slug: string;
	title: string;
	date: string;
	updated?: string;
	excerpt: string;
	tag: string;
	seo_title?: string;
	seo_description?: string;
	keywords: string[];
	wordCount?: number;
	readingMinutes?: number;
}

/** Title / description / keywords for an article, with sensible fallbacks. */
export function articleMeta(post: ArticleInput, suffix = `${SITE_NAME} Blog`) {
	const keywords = post.keywords.length
		? [...post.keywords, ...CORE_KEYWORDS.slice(0, 3)]
		: [post.tag.toLowerCase(), ...CORE_KEYWORDS.slice(0, 5)];
	return {
		title: pageTitle(post.seo_title ?? post.title, suffix),
		socialTitle: post.seo_title ?? post.title,
		description: metaDescription(post.seo_description ?? post.excerpt),
		keywords: [...new Set(keywords.filter(Boolean))]
	};
}

/** BlogPosting (or TechArticle for research) + BreadcrumbList for an article page. */
export function articleSchema(
	post: ArticleInput,
	opts: { path: string; section: { name: string; path: string }; type?: string }
) {
	const url = absoluteUrl(opts.path);
	const meta = articleMeta(post);
	return graph(
		{
			'@type': opts.type ?? 'BlogPosting',
			'@id': `${url}#article`,
			mainEntityOfPage: { '@type': 'WebPage', '@id': url },
			url,
			headline: post.title,
			alternativeHeadline: post.seo_title,
			name: post.seo_title ?? post.title,
			description: meta.description,
			abstract: metaDescription(post.excerpt, 600),
			image: [DEFAULT_OG_IMAGE.url],
			datePublished: isoDate(post.date),
			dateModified: isoDate(post.updated ?? post.date),
			author: { '@id': ORG_ID },
			publisher: { '@id': ORG_ID },
			isPartOf: { '@id': opts.section.path === '/blog' ? BLOG_ID : `${SITE_URL}${opts.section.path}` },
			articleSection: post.tag,
			keywords: meta.keywords.join(', '),
			about: post.keywords.slice(0, 3).map((k) => ({ '@type': 'Thing', name: k })),
			audience: {
				'@type': 'Audience',
				audienceType: 'Nonprofit fundraisers, development directors and major gift officers'
			},
			wordCount: post.wordCount,
			timeRequired: post.readingMinutes ? `PT${post.readingMinutes}M` : undefined,
			inLanguage: 'en-US',
			isAccessibleForFree: true
		},
		breadcrumbSchema([
			{ name: SITE_NAME, path: '/' },
			opts.section,
			{ name: post.title, path: opts.path }
		])
	);
}
