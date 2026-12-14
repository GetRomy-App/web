import { buildLlmsTxt } from '$lib/llms';

export const prerender = true;

export async function GET() {
	return new Response(await buildLlmsTxt(), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}
