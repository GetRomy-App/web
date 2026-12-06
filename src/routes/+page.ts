import type { PageLoad } from './$types';

// Static HTML for the homepage: fastest TTFB and fully-rendered markup for crawlers.
export const prerender = true;

export const load: PageLoad = async () => {
	return {};
};
