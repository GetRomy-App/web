import fs from 'fs/promises';
import path from 'path';
import { getAllPosts, getPost, type PostMeta } from '$lib/content';
import { SITE_URL, APP_URL } from '$lib/seo';

/**
 * llms.txt / llms-full.txt for AI answer engines (GEO).
 * The hand-written intro lives in content/llms.txt; post indexes are generated
 * from content/posts so they never go stale.
 */

export function postUrl(p: PostMeta): string {
	return `${SITE_URL}${p.has_benchmarks ? '/labs/blog/' : '/blog/'}${p.slug}`;
}

async function intro(): Promise<string> {
	try {
		return (await fs.readFile(path.join(process.cwd(), 'content', 'llms.txt'), 'utf-8')).trim();
	} catch {
		return '# Rōmy';
	}
}

const EXTRA = `## Also known as

The name is written "Rōmy" (with a macron over the o). People also search for it as "Romy" or "GetRomy". Rōmy is AI prospect research and donor intelligence software for small nonprofits, made by GetRomy LLC.

## Who it is for

Small and mid-sized nonprofits: development directors, executive directors, major gift officers and prospect researchers who need wealth screening and donor research without enterprise pricing.

## Key pages

- [Home](${SITE_URL}/): What Rōmy does
- [Product](${APP_URL}): The Rōmy app
- [Labs / PIF-Bench v2](${SITE_URL}/labs): An open, rubric-graded benchmark of AI systems on nonprofit development work
- [Blog](${SITE_URL}/blog): Field notes and research on major gifts, donor stewardship and prospect research
- [Blog RSS](${SITE_URL}/blog/rss.xml)
- [Security](${SITE_URL}/security), [Privacy](${SITE_URL}/privacy), [Prospect privacy notice](${SITE_URL}/privacy/prospects), [Sub-processors](${SITE_URL}/subprocessors)
- [Status](${SITE_URL}/status)
- [Full text of all posts](${SITE_URL}/llms-full.txt)`;

export async function buildLlmsTxt(): Promise<string> {
	const posts = await getAllPosts();
	const research = posts.filter((p) => p.has_benchmarks);
	const blog = posts.filter((p) => !p.has_benchmarks);
	const line = (p: PostMeta) =>
		`- [${p.title}](${postUrl(p)}): ${p.seo_description || p.excerpt.slice(0, 200)}`;
	return `${await intro()}

${EXTRA}

## Research

${research.map(line).join('\n')}

## Blog posts

${blog.map(line).join('\n')}
`;
}

export async function buildLlmsFullTxt(): Promise<string> {
	const metas = await getAllPosts();
	const sections: string[] = [];
	for (const meta of metas) {
		const post = await getPost(meta.slug);
		if (!post) continue;
		const header = [
			`## ${post.title}`,
			'',
			`URL: ${postUrl(post)}`,
			`Published: ${post.date}`,
			post.tag ? `Category: ${post.tag}` : null,
			post.keywords.length ? `Topics: ${post.keywords.join(', ')}` : null,
			'',
			`> ${post.excerpt}`,
			''
		].filter((l) => l !== null);
		sections.push([...header, post.text.replace(/^#\s.*\n+/, '')].join('\n'));
	}
	return `${await intro()}

${EXTRA}

---

# All posts (full text)

${sections.join('\n\n---\n\n')}
`;
}
