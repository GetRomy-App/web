/**
 * Canonical origin. Must be the host that answers 200 in production: the apex
 * domain redirects to www, and a canonical that redirects sends mixed signals.
 */
export const SITE_URL = 'https://www.getromy.app';
export const SITE_NAME = 'Rōmy';

export const OG_IMAGE = {
	url: `${SITE_URL}/og-image.jpg`,
	width: 1200,
	height: 630,
	alt: 'Rōmy — donor intelligence for small nonprofits'
};

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

type JsonLd = Record<string, unknown>;

export function absoluteUrl(path: string): string {
	return `${SITE_URL}${path}`;
}

/** Append the brand unless it would push the title past what search results show. */
export function brandTitle(title: string, brand: string = SITE_NAME): string {
	const full = `${title} | ${brand}`;
	return full.length <= 65 ? full : title;
}

/** Serialise JSON-LD so content can never close the script tag early. */
export function jsonLdScript(data: JsonLd): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</` + `script>`;
}

export function xmlEscape(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

export const websiteSchema: JsonLd = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	name: SITE_NAME,
	url: absoluteUrl('/'),
	inLanguage: 'en-US',
	publisher: { '@id': ORG_ID }
};

export function breadcrumbSchema(items: { name: string; path: string }[]): JsonLd {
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

interface ArticleInput {
	title: string;
	date: string;
	tag: string;
	seo_description: string;
	keywords: string[];
}

export function articleSchema(post: ArticleInput, path: string): JsonLd {
	const url = absoluteUrl(path);
	return {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: url,
		url,
		headline: post.title,
		description: post.seo_description,
		image: OG_IMAGE.url,
		datePublished: post.date || undefined,
		articleSection: post.tag || undefined,
		keywords: post.keywords.length ? post.keywords : undefined,
		inLanguage: 'en-US',
		isPartOf: { '@id': WEBSITE_ID },
		author: { '@type': 'Organization', '@id': ORG_ID, name: SITE_NAME, url: absoluteUrl('/') },
		publisher: { '@id': ORG_ID }
	};
}
