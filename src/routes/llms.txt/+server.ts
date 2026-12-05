import { LLMS_HEADER, postsByTag, postLine, textResponse } from '$lib/llms';

export const prerender = true;

const ORDER = ['Research', 'Industry', 'Engineering', 'Data Science', 'Field Notes'];

export async function GET() {
	const groups = await postsByTag();
	const rank = (t: string) => (ORDER.includes(t) ? ORDER.indexOf(t) : ORDER.length);
	const tags = [...groups.keys()].sort((a, b) => rank(a) - rank(b));

	let body = LLMS_HEADER;
	for (const tag of tags) {
		body += `\n## Articles: ${tag}\n\n${groups.get(tag)!.map(postLine).join('\n')}\n`;
	}
	body += `\n## Optional\n\n- [Full text of every article](https://getromy.app/llms-full.txt)\n`;
	return textResponse(body);
}
