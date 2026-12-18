/**
 * Shared SEO / GEO helpers: canonical URLs, meta-description trimming and
 * schema.org JSON-LD builders. Keep every page's structured data coming from
 * here so the entity graph (Organization ↔ WebSite ↔ Blog ↔ BlogPosting)
 * stays consistent for search engines and AI answer engines.
 */

export const SITE_URL = 'https://getromy.app';
export const SITE_NAME = 'Rōmy';
export const ORG_NAME = 'GetRomy LLC';
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const OG_IMAGE_WIDTH = 1920;
export const OG_IMAGE_HEIGHT = 1080;
export const LOGO_URL = `${SITE_URL}/icon-logo.png`;
export const TWITTER_HANDLE = '@RomyFindsMoney';

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const BLOG_ID = `${SITE_URL}/blog#blog`;

/** Core topical entities Rōmy should be associated with (used in `knowsAbout` / `about`). */
export const CORE_TOPICS = [
	'Prospect research',
	'Donor intelligence',
	'Wealth screening',
	'Major gift fundraising',
	'Nonprofit fundraising',
	'Donor stewardship',
	'Planned giving',
	'Donor retention',
	'Fundraising software for small nonprofits'
];

export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** Strip markdown-ish emphasis so excerpts read cleanly in snippets. */
function plain(text: string): string {
	return text
		.replace(/\*\*?([^*]+)\*\*?/g, '$1')
		.replace(/_([^_]+)_/g, '$1')
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
		.replace(/\s+/g, ' ')
		.trim();
}

/** Trim to a search-snippet-sized description (≤ max chars) at a word boundary. */
export function metaDescription(text: string, max = 158): string {
	const t = plain(text);
	if (t.length <= max) return t;
	const cut = t.slice(0, max - 1);
	const at = cut.lastIndexOf(' ');
	return `${(at > 80 ? cut.slice(0, at) : cut).replace(/[,;:—–\-\s]+$/, '')}…`;
}

/** Serialise JSON-LD safely for {@html} injection (no `</script>` breakouts). */
export function jsonLd(data: unknown): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</script>`;
}

export function toIsoDate(value: string | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return isNaN(d.getTime()) ? undefined : d.toISOString();
}

export const organizationRef = { '@id': ORG_ID };

export function breadcrumbs(items: { name: string; path: string }[]) {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: item.name,
			item: absoluteUrl(item.path)
		}))
	};
}

export interface ArticleSeoInput {
	path: string;
	title: string;
	description: string;
	date: string;
	updated?: string;
	tag?: string;
	keywords?: string[];
	wordCount?: number;
	section: { name: string; path: string };
	type?: 'BlogPosting' | 'TechArticle' | 'ScholarlyArticle';
}

export function articleGraph(a: ArticleSeoInput) {
	const url = absoluteUrl(a.path);
	const published = toIsoDate(a.date);
	const modified = toIsoDate(a.updated) ?? published;
	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': a.type ?? 'BlogPosting',
				'@id': `${url}#article`,
				headline: a.title.slice(0, 110),
				name: a.title,
				description: a.description,
				url,
				mainEntityOfPage: { '@type': 'WebPage', '@id': url },
				datePublished: published,
				dateModified: modified,
				inLanguage: 'en-US',
				articleSection: a.tag || undefined,
				keywords: a.keywords?.length ? a.keywords.join(', ') : undefined,
				wordCount: a.wordCount,
				image: {
					'@type': 'ImageObject',
					url: OG_IMAGE,
					width: OG_IMAGE_WIDTH,
					height: OG_IMAGE_HEIGHT
				},
				author: organizationRef,
				publisher: organizationRef,
				isPartOf: a.section.path === '/blog' ? { '@id': BLOG_ID } : { '@id': WEBSITE_ID },
				about: CORE_TOPICS.slice(0, 5).map((name) => ({ '@type': 'Thing', name }))
			},
			breadcrumbs([{ name: 'Home', path: '/' }, a.section, { name: a.title, path: a.path }])
		]
	};
}
