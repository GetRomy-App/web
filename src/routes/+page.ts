import type { PageLoad } from './$types';

// The landing page is fully static — prerender it so crawlers get complete HTML instantly.
export const prerender = true;

export const load: PageLoad = async () => {
	return {};
};
