import { getAllPosts } from '$lib/content';
import { buildLlmsTxt } from '$lib/llms';

export const prerender = true;

export async function GET() {
	const body = await buildLlmsTxt(await getAllPosts(), false);
	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
