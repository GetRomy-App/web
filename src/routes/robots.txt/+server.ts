export const prerender = true;

/**
 * Search engines and AI answer engines are welcome everywhere public.
 * AI crawlers are listed explicitly so their access is unambiguous (GEO).
 */
const AI_AND_SEARCH_BOTS = [
	'Googlebot',
	'Bingbot',
	'Google-Extended',
	'GPTBot',
	'OAI-SearchBot',
	'ChatGPT-User',
	'ClaudeBot',
	'Claude-SearchBot',
	'Claude-User',
	'anthropic-ai',
	'PerplexityBot',
	'Perplexity-User',
	'Applebot',
	'Applebot-Extended',
	'DuckAssistBot',
	'Amazonbot',
	'Meta-ExternalAgent',
	'cohere-ai',
	'MistralAI-User',
	'YouBot'
];

export function GET() {
	const groups = AI_AND_SEARCH_BOTS.map(
		(bot) => `User-agent: ${bot}\nAllow: /\nDisallow: /api/\n`
	).join('\n');

	const body = `# Rōmy — https://getromy.app
# LLM-readable site map: https://getromy.app/llms.txt

User-agent: *
Allow: /
Disallow: /api/

${groups}
Sitemap: https://getromy.app/sitemap.xml
`;
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
