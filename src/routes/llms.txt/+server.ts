import { getAllPosts, type PostMeta } from '$lib/content';
import { PLANS, SITE_URL, absoluteUrl, postPath } from '$lib/seo';

export const prerender = true;

/** A plain-text guide to the site for AI assistants and answer engines (llmstxt.org). */
export async function GET() {
	const posts = await getAllPosts();
	const link = (p: PostMeta) => `- [${p.title}](${absoluteUrl(postPath(p))}): ${p.seo_description}`;
	const section = (heading: string, items: PostMeta[]) =>
		items.length ? `## ${heading}\n\n${items.map(link).join('\n')}\n` : '';

	const research = posts.filter((p) => p.tag !== 'Field Notes' && p.tag !== 'Industry');
	const industry = posts.filter((p) => p.tag === 'Industry');
	const fieldNotes = posts.filter((p) => p.tag === 'Field Notes');

	const body = `# Rōmy

> Rōmy helps small nonprofits find new major donors at a fraction of the cost of existing solutions.

Rōmy is a donor intelligence platform built for small nonprofit teams. It uses AI-powered prospect research to surface wealth indicators, giving histories, and affinity signals — then distills them into actionable donor profiles.

## Features

- Donor Discovery: AI-powered prospect research with wealth indicators, giving history, and affinity signals
- Fraction of the Cost: No enterprise contracts or per-seat licensing — donor intelligence at a price built for small nonprofits
- Ready to Act On: Every prospect comes with connection points, giving capacity, and outreach angles

## Pricing

${PLANS.map((p) => `- ${p.name}: $${p.yearly.toLocaleString('en-US')} per year, or $${p.monthly} per month`).join('\n')}

## Key pages

- [Home](${SITE_URL}/): What Rōmy is and who it is for
- [Labs](${SITE_URL}/labs): PIF-Bench, an open benchmark of AI on nonprofit development work
- [Blog](${SITE_URL}/blog): Letters and research on fundraising, prospect research and donor stewardship
- [Security](${SITE_URL}/security): How Rōmy protects customer data
- [Status](${SITE_URL}/status): Live operational status and uptime history

${section('Research and product', research)}
${section('Fundraising industry', industry)}
${section('Field notes', fieldNotes)}
## Company

- Legal name: GetRomy LLC
- Product: https://intel.getromy.app
- X: https://x.com/RomyFindsMoney
- GitHub: https://github.com/GetRomy-App
- Contact: howard@getromy.app, solomon@getromy.app
`;

	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
