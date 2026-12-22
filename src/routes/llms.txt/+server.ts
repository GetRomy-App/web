import { getAllPosts, postPath, type PostMeta } from '$lib/content';
import intro from '$lib/llms-intro.md?raw';
import { SITE, absoluteUrl } from '$lib/seo';

export const prerender = true;

function section(heading: string, posts: PostMeta[]): string {
	const links = posts.map(
		(post) => `- [${post.title}](${absoluteUrl(postPath(post))}): ${post.seo_description}`
	);
	return `## ${heading}\n\n${links.join('\n')}`;
}

export async function GET() {
	const posts = await getAllPosts();
	const fieldNotes = posts.filter((p) => p.tag === 'Field Notes');
	const industry = posts.filter((p) => p.tag === 'Industry');
	const research = posts.filter((p) => !fieldNotes.includes(p) && !industry.includes(p));

	const pages = `## Pages

- [Benchmarks (Rōmy Labs)](${SITE}/labs)
- [Blog](${SITE}/blog)
- [Service status](${SITE}/status)
- [Security overview](${SITE}/security)
- [Prospect privacy notice](${SITE}/privacy/prospects)`;

	const body = [
		intro.trim(),
		pages,
		section('Research and engineering', research),
		section('Fundraising strategy', industry),
		section('Field notes on donor relationships', fieldNotes)
	].join('\n\n');

	return new Response(`${body}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
