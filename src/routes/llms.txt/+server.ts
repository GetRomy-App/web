import intro from '$lib/server/llms-intro.md?raw';
import { getAllPosts, postPath, type PostMeta } from '$lib/content';
import { absoluteUrl } from '$lib/seo';

export const prerender = true;

function list(posts: PostMeta[]): string {
	return posts
		.map((p) => `- [${p.title}](${absoluteUrl(postPath(p))}): ${p.seo_description}`)
		.join('\n');
}

export async function GET() {
	const posts = await getAllPosts();
	const research = posts.filter((p) => p.has_benchmarks || p.tag !== 'Field Notes');
	const fieldNotes = posts.filter((p) => !research.includes(p));

	const body = `${intro.trim()}

## Research and industry articles

${list(research)}

## Field Notes on donor relationships

${list(fieldNotes)}
`;

	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
