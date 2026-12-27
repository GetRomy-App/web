import { absoluteUrl } from '$lib/seo';

export const prerender = true;

// One open group on purpose: it already admits AI crawlers, so they need no rules of their own.
export function GET() {
	return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
}
