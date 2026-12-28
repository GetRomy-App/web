/**
 * Canonical origin. Must be the host that answers 200 in production: the apex
 * (getromy.app) redirects to www, so canonicals and sitemap URLs use www.
 * If the primary domain is ever flipped in Vercel, change this one line and
 * the Sitemap line in static/robots.txt.
 */
export const SITE_URL = 'https://www.getromy.app';
export const SITE_NAME = 'Rōmy';

export const OG_IMAGE = {
	url: `${SITE_URL}/og-image.png`,
	width: 1200,
	height: 630,
	alt: 'Rōmy: donor intelligence for small nonprofits'
};

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function absoluteUrl(path: string): string {
	return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

/** Shorten long copy to a search-snippet length at a word boundary. */
export function snippet(text: string, max = 158): string {
	const clean = text.replace(/[*_]/g, '').replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max - 1);
	return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.—–-]+$/, '')}…`;
}

/** Serialise JSON-LD so no value can close the surrounding script tag. */
export function jsonLdScript(data: object): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}<` + `/script>`;
}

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

export const organizationSchema = {
	'@type': 'Organization',
	'@id': ORG_ID,
	name: SITE_NAME,
	legalName: 'GetRomy LLC',
	alternateName: 'GetRomy',
	url: `${SITE_URL}/`,
	logo: `${SITE_URL}/web-app-manifest-512x512.png`,
	description: 'Donor intelligence platform for small nonprofits',
	knowsAbout: [
		'Prospect research',
		'Wealth screening',
		'Major gift fundraising',
		'Donor stewardship',
		'Planned giving'
	],
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'solomon@getromy.app',
		contactType: 'sales'
	},
	sameAs: ['https://x.com/RomyFindsMoney', 'https://github.com/GetRomy-App']
};

export const websiteSchema = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	url: `${SITE_URL}/`,
	name: SITE_NAME,
	alternateName: 'GetRomy',
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

interface ArticleInput {
	title: string;
	seo_title: string;
	seo_description: string;
	keywords: string[];
	date: string;
	tag: string;
	wordCount: number;
}

export function articleSchema(post: ArticleInput, path: string, type = 'BlogPosting') {
	const url = absoluteUrl(path);
	return {
		'@type': type,
		'@id': `${url}#article`,
		mainEntityOfPage: url,
		url,
		headline: post.title,
		alternativeHeadline: post.seo_title,
		description: post.seo_description,
		keywords: post.keywords.join(', '),
		articleSection: post.tag,
		datePublished: post.date,
		wordCount: post.wordCount,
		inLanguage: 'en-US',
		image: OG_IMAGE.url,
		author: { '@id': ORG_ID },
		publisher: { '@id': ORG_ID },
		isPartOf: { '@id': WEBSITE_ID }
	};
}
