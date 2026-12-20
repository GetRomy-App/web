import type { PageLoad } from './$types';

// Static landing page — prerender for fastest TTFB / LCP and fully crawlable HTML.
export const prerender = true;

export const load: PageLoad = async () => {
	return {};
};
