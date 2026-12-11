import type { PageLoad } from './$types';

// Static marketing page: prerender for fastest first paint (Core Web Vitals).
export const prerender = true;

export const load: PageLoad = async () => {
	return {};
};
