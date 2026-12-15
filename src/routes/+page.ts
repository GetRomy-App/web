import type { PageLoad } from './$types';

// Static marketing page: prerender for instant, crawler-friendly HTML.
export const prerender = true;

export const load: PageLoad = async () => {
	return {};
};
