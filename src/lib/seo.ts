/**
 * Canonical origin. Must be the host that answers 200: the apex (getromy.app) redirects to www,
 * and a canonical or sitemap URL that redirects is a mixed signal to search engines.
 */
export const SITE = 'https://www.getromy.app';

export const SITE_NAME = 'Rōmy';
export const OG_IMAGE = `${SITE}/og-image.jpg`;
export const OG_IMAGE_ALT = 'Rōmy: donor intelligence for small nonprofits';

/** Node ids that let the JSON-LD blocks on a page refer to each other. */
export const ORGANIZATION_ID = `${SITE}/#organization`;
const WEBSITE_ID = `${SITE}/#website`;

const TITLE_LIMIT = 65;

export type JsonLd = Record<string, unknown>;

/** Absolute canonical URL for a root-relative path. */
export function absoluteUrl(path: string): string {
	return `${SITE}${path}`;
}

/** Append the brand only when it fits, so it never pushes the keywords out of the result title. */
export function brandTitle(title: string): string {
	const branded = `${title} | ${SITE_NAME}`;
	return branded.length <= TITLE_LIMIT ? branded : title;
}

export function xmlEscape(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

/** Serialise JSON-LD to a script tag. `<` is escaped so no value can close the tag early. */
export function jsonLdScript(data: JsonLd): string {
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json">${json}</` + `script>`;
}

export const websiteLd: JsonLd = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	name: SITE_NAME,
	alternateName: 'GetRomy',
	url: `${SITE}/`,
	inLanguage: 'en-US',
	publisher: { '@id': ORGANIZATION_ID }
};

export const softwareLd: JsonLd = {
	'@context': 'https://schema.org',
	'@type': 'SoftwareApplication',
	name: SITE_NAME,
	url: `${SITE}/`,
	applicationCategory: 'BusinessApplication',
	operatingSystem: 'Web',
	description:
		'Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions. AI-powered prospect research with wealth indicators, giving history, and affinity signals.',
	image: OG_IMAGE,
	publisher: { '@id': ORGANIZATION_ID },
	audience: { '@type': 'Audience', audienceType: 'Small nonprofit development teams' },
	featureList: [
		'AI-powered donor prospect research',
		'Wealth indicator screening',
		'Giving history analysis',
		'Affinity signal detection',
		'Actionable donor profiles',
		'No enterprise contracts required'
	]
};

export function breadcrumbLd(items: { name: string; path: string }[]): JsonLd {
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

export function collectionLd(
	name: string,
	description: string,
	path: string,
	posts: { title: string; path: string }[]
): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name,
		description,
		url: absoluteUrl(path),
		isPartOf: { '@id': WEBSITE_ID },
		mainEntity: {
			'@type': 'ItemList',
			itemListElement: posts.map((post, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				name: post.title,
				url: absoluteUrl(post.path)
			}))
		}
	};
}

export function articleLd(post: {
	title: string;
	seo_description: string;
	date: string;
	tag: string;
	keywords: string[];
	path: string;
}): JsonLd {
	const url = absoluteUrl(post.path);
	return {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		headline: post.title,
		description: post.seo_description,
		datePublished: post.date,
		articleSection: post.tag,
		keywords: post.keywords,
		image: OG_IMAGE,
		inLanguage: 'en-US',
		url,
		mainEntityOfPage: url,
		author: { '@type': 'Organization', '@id': ORGANIZATION_ID, name: SITE_NAME, url: `${SITE}/` },
		publisher: { '@id': ORGANIZATION_ID }
	};
}
