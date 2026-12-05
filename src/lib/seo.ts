/**
 * Central SEO / GEO configuration.
 *
 * Every page renders its own <Seo /> block (see $lib/components/Seo.svelte) so
 * titles, descriptions, canonicals and Open Graph tags are never duplicated or
 * inherited from the root layout. Structured data helpers here produce the
 * schema.org JSON-LD that search engines and AI answer engines read.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const ORG_NAME = 'GetRomy LLC';
export const TWITTER = '@RomyFindsMoney';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_OG_IMAGE_ALT =
	'Rōmy — AI donor intelligence and prospect research for small nonprofits';
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;

/** Core terms we want associated with the brand everywhere. */
export const CORE_KEYWORDS = [
	'Rōmy',
	'donor intelligence',
	'AI prospect research',
	'nonprofit prospect research software',
	'major donor prospecting',
	'wealth screening for small nonprofits',
	'donor research tool',
	'nonprofit fundraising software'
];

/** Topic clusters per post tag — used for keywords and schema `about`. */
const TAG_KEYWORDS: Record<string, string[]> = {
	'Field Notes': [
		'donor stewardship',
		'donor relationships',
		'major gift fundraising',
		'nonprofit development officer',
		'donor retention',
		'fundraising stories'
	],
	Industry: [
		'nonprofit fundraising strategy',
		'major gifts',
		'prospect research',
		'wealth screening',
		'donor cultivation',
		'small nonprofit fundraising'
	],
	Research: [
		'AI benchmark',
		'AI prospect research comparison',
		'donor research benchmark',
		'ChatGPT vs Claude vs Gemini for nonprofits'
	],
	Engineering: ['donor intelligence platform', 'AI for nonprofits', 'prospect research automation'],
	'Data Science': ['wealth indicators', 'giving capacity', 'donor data analysis']
};

/** Extra keywords triggered by words in a post's title or slug. */
const TOPIC_RULES: [RegExp, string[]][] = [
	[/capacity|wealth|screen/i, ['wealth screening', 'giving capacity', 'capacity ratings']],
	[/major gift|ask|asking/i, ['major gift solicitation', 'making the ask']],
	[/timing/i, ['major gift timing', 'when to ask a donor']],
	[/crm|spreadsheet|portfolio/i, ['donor CRM', 'portfolio management', 'donor database']],
	[/board|trustee/i, ['nonprofit board fundraising', 'board engagement']],
	[
		/will|bequest|named in|flowers|funeral|pallbearer|hospice|grief/i,
		['planned giving', 'legacy giving', 'bequest donors']
	],
	[/thank|card|note/i, ['donor thank you notes', 'donor acknowledgment']],
	[/autopay|auto-debit|monthly|standing order/i, ['monthly giving', 'recurring donors']],
	[/fidelity|advisor|daf/i, ['donor-advised funds', 'DAF giving']],
	[/volunteer/i, ['volunteer to donor conversion']],
	[/annual report/i, ['nonprofit annual report']],
	[/gala|event|registration|reunion/i, ['fundraising events', 'event fundraising']],
	[/small nonprofit|gap/i, ['small nonprofit fundraising', 'affordable prospect research']],
	[/first gift|first-generation|first ask/i, ['first-time donors', 'donor acquisition']],
	[/benchmark|pif/i, ['PIF-Bench', 'AI donor research benchmark']]
];

export function postKeywords(post: { title: string; slug: string; tag: string }): string[] {
	const haystack = `${post.title} ${post.slug.replace(/-/g, ' ')}`;
	const set = new Set<string>(TAG_KEYWORDS[post.tag] ?? []);
	for (const [re, words] of TOPIC_RULES) if (re.test(haystack)) words.forEach((w) => set.add(w));
	['donor intelligence', 'nonprofit fundraising', 'prospect research'].forEach((w) => set.add(w));
	return [...set];
}

/**
 * Trim long copy (post excerpts can run 1,000+ characters) to a snippet-sized
 * meta description, cutting at a sentence or word boundary. Strips markdown.
 */
export function metaDescription(text: string, max = 158): string {
	const clean = text.replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const slice = clean.slice(0, max);
	const sentenceEnd = Math.max(
		slice.lastIndexOf('. '),
		slice.lastIndexOf('? '),
		slice.lastIndexOf('! ')
	);
	if (sentenceEnd > max * 0.55) return slice.slice(0, sentenceEnd + 1);
	return slice.slice(0, slice.lastIndexOf(' ')).replace(/[,;:—–-]+$/, '') + '…';
}

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** ISO 8601 date for schema / article meta; undefined if unparseable. */
export function isoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
}

/** Escape a JSON-LD payload so it can be safely inlined in a <script> tag. */
export function jsonLd(data: unknown): string {
	const json = JSON.stringify(data)
		.replace(/</g, '\\u003c')
		.replace(/>/g, '\\u003e')
		.replace(/&/g, '\\u0026');
	return `<script type="application/ld+json">${json}</script>`;
}

export const organizationSchema = {
	'@context': 'https://schema.org',
	'@type': 'Organization',
	'@id': `${SITE_URL}/#organization`,
	name: ORG_NAME,
	alternateName: ['Rōmy', 'GetRomy'],
	url: SITE_URL,
	logo: { '@type': 'ImageObject', url: LOGO_URL, width: 256, height: 256 },
	description:
		'GetRomy LLC builds Rōmy, an AI donor intelligence and prospect research platform for small nonprofits.',
	knowsAbout: [
		'Prospect research',
		'Donor intelligence',
		'Wealth screening',
		'Major gift fundraising',
		'Nonprofit fundraising',
		'Planned giving',
		'Donor stewardship',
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

export const websiteSchema = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': `${SITE_URL}/#website`,
	url: SITE_URL,
	name: SITE_NAME,
	alternateName: ['Rōmy Donor Intelligence', 'GetRomy'],
	description: 'AI donor intelligence and prospect research for small nonprofits.',
	inLanguage: 'en-US',
	publisher: { '@id': `${SITE_URL}/#organization` }
};

export const softwareSchema = {
	'@context': 'https://schema.org',
	'@type': 'SoftwareApplication',
	'@id': `${SITE_URL}/#software`,
	name: SITE_NAME,
	url: SITE_URL,
	sameAs: ['https://intel.getromy.app'],
	image: DEFAULT_OG_IMAGE,
	screenshot: `${SITE_URL}/screenshot.png`,
	applicationCategory: 'BusinessApplication',
	applicationSubCategory: 'Nonprofit prospect research and donor intelligence',
	operatingSystem: 'Web, macOS, Windows, Linux',
	description:
		'Rōmy is AI donor intelligence software that helps small nonprofits find new major donors at a fraction of the cost of existing solutions — prospect research with wealth indicators, giving history, and affinity signals distilled into actionable donor profiles.',
	audience: {
		'@type': 'Audience',
		audienceType:
			'Small nonprofits, development officers, major gift officers, prospect researchers'
	},
	offers: {
		'@type': 'Offer',
		price: '0',
		priceCurrency: 'USD',
		availability: 'https://schema.org/InStock'
	},
	publisher: { '@id': `${SITE_URL}/#organization` },
	featureList: [
		'AI-powered donor prospect research',
		'Wealth indicator screening',
		'Giving history analysis',
		'Affinity signal detection',
		'Actionable donor profiles with outreach angles',
		'No enterprise contracts or per-seat licensing'
	]
};

export function breadcrumbSchema(items: { name: string; path: string }[]) {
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

export function blogPostingSchema(post: {
	slug: string;
	title: string;
	date: string;
	excerpt: string;
	tag: string;
	wordCount?: number;
	basePath: string;
	type?: 'BlogPosting' | 'Article';
}) {
	const url = absoluteUrl(`${post.basePath}/${post.slug}`);
	const published = isoDate(post.date);
	return {
		'@context': 'https://schema.org',
		'@type': post.type ?? 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		url,
		headline: post.title.length > 110 ? post.title.slice(0, 107) + '…' : post.title,
		name: post.title,
		description: metaDescription(post.excerpt, 300),
		image: [DEFAULT_OG_IMAGE],
		datePublished: published,
		dateModified: published,
		inLanguage: 'en-US',
		articleSection: post.tag,
		keywords: postKeywords(post).join(', '),
		wordCount: post.wordCount,
		isAccessibleForFree: true,
		author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
		publisher: {
			'@id': `${SITE_URL}/#organization`,
			'@type': 'Organization',
			name: ORG_NAME,
			logo: { '@type': 'ImageObject', url: LOGO_URL }
		},
		isPartOf: { '@id': `${SITE_URL}/#website` },
		about: (TAG_KEYWORDS[post.tag] ?? []).slice(0, 4).map((name) => ({ '@type': 'Thing', name }))
	};
}
