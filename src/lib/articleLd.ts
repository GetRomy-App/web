import type { Post } from '$lib/content';
import {
	ORG_ID,
	WEBSITE_ID,
	LOGO_URL,
	ORG_NAME,
	absoluteUrl,
	isoDate,
	breadcrumbLd
} from '$lib/seo';

/** BlogPosting + BreadcrumbList JSON-LD for a post rendered at `path`. */
export function articleJsonLd(
	post: Post,
	path: string,
	image: string,
	section: { name: string; path: string }
) {
	const url = absoluteUrl(path);
	const published = isoDate(post.date);
	const modified = post.updated && published && post.updated > published ? post.updated : published;
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'BlogPosting',
			'@id': `${url}#article`,
			mainEntityOfPage: { '@type': 'WebPage', '@id': url },
			url,
			headline: post.title,
			alternativeHeadline: post.seo_title !== post.title ? post.seo_title : undefined,
			description: post.description,
			abstract: post.excerpt || undefined,
			image: { '@type': 'ImageObject', url: absoluteUrl(image), width: 1200, height: 630 },
			datePublished: published,
			dateModified: modified,
			author: { '@type': 'Organization', '@id': ORG_ID, name: 'Rōmy', url: absoluteUrl('/') },
			publisher: {
				'@type': 'Organization',
				'@id': ORG_ID,
				name: ORG_NAME,
				logo: { '@type': 'ImageObject', url: LOGO_URL }
			},
			isPartOf: { '@id': WEBSITE_ID },
			articleSection: post.tag || undefined,
			keywords: post.keywords.length ? post.keywords.join(', ') : undefined,
			wordCount: post.wordCount,
			inLanguage: 'en-US',
			isAccessibleForFree: true
		},
		breadcrumbLd([{ name: 'Home', path: '/' }, section, { name: post.title, path }])
	];
}
