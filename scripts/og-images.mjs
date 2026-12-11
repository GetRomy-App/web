#!/usr/bin/env node
/**
 * Generate 1200×630 Open Graph / Twitter share cards.
 *
 *   node scripts/og-images.mjs            # only posts missing a card
 *   node scripts/og-images.mjs --force    # regenerate everything
 *
 * Output:
 *   static/og/default.jpg                  site-wide card
 *   static/og/blog/<slug>.jpg              one per /blog post
 *   static/og/labs/blog/<slug>.jpg         one per /labs post
 *
 * Needs Playwright with a Chromium build (set CHROMIUM_PATH to use a specific binary).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const POSTS = path.join(ROOT, 'content', 'posts');
const OUT = path.join(ROOT, 'static', 'og');
const FONT = path.join(ROOT, 'static', 'fonts', 'Archivo-VariableFont_wdth,wght.woff2');
const force = process.argv.includes('--force');

const esc = (s) =>
	String(s)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');

function card({ eyebrow, title, footer }, fontData) {
	const size = title.length > 70 ? 56 : title.length > 45 ? 64 : 76;
	return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${fontData}) format('woff2');font-weight:100 900;}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;font-family:Archivo,system-ui,sans-serif;color:#fcfcfc;background:#0d0d0e;overflow:hidden;position:relative}
.glow{position:absolute;border-radius:50%;filter:blur(90px)}
.g1{width:620px;height:620px;right:-180px;top:-260px;background:#2563eb;opacity:.85}
.g2{width:520px;height:520px;left:-240px;bottom:-300px;background:#1d4ed8;opacity:.6}
.wrap{position:relative;z-index:1;height:100%;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between}
.eyebrow{font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:#a1a1aa;font-weight:500}
h1{font-size:${size}px;line-height:1.06;letter-spacing:-.03em;font-weight:500;max-width:1000px}
.foot{display:flex;align-items:center;justify-content:space-between;font-size:26px;color:#d4d4d8}
.brand{font-size:40px;font-weight:600;letter-spacing:-.02em;color:#fff}
</style></head><body><div class="glow g1"></div><div class="glow g2"></div>
<div class="wrap"><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1>
<div class="foot"><span>${esc(footer)}</span><span class="brand">Rōmy</span></div></div></body></html>`;
}

async function exists(p) {
	try {
		await fs.access(p);
		return true;
	} catch {
		return false;
	}
}

const fontData = (await fs.readFile(FONT)).toString('base64');
const jobs = [
	{
		out: path.join(OUT, 'default.jpg'),
		eyebrow: 'Donor intelligence for small nonprofits',
		title: 'Find your next major donor at a fraction of the cost.',
		footer: 'AI prospect research · getromy.app'
	}
];

for (const slug of await fs.readdir(POSTS)) {
	const file = path.join(POSTS, slug, 'index.mdoc');
	if (!(await exists(file))) continue;
	const { data } = matter(await fs.readFile(file, 'utf8'));
	const labs = Boolean(data.has_benchmarks);
	jobs.push({
		out: path.join(OUT, labs ? 'labs/blog' : 'blog', `${slug}.jpg`),
		eyebrow: labs ? `Rōmy Labs · ${data.tag ?? 'Research'}` : `Rōmy Blog · ${data.tag ?? ''}`,
		title: data.title ?? slug,
		footer: labs ? 'getromy.app/labs' : 'getromy.app/blog'
	});
}

const browser = await chromium.launch(
	process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
);
const page = await browser.newPage({
	viewport: { width: 1200, height: 630 },
	deviceScaleFactor: 1
});
let made = 0;
for (const job of jobs) {
	if (!force && (await exists(job.out))) continue;
	await fs.mkdir(path.dirname(job.out), { recursive: true });
	await page.setContent(card(job, fontData), { waitUntil: 'load' });
	await page.evaluate(() => document.fonts.ready);
	await page.screenshot({ path: job.out, type: 'jpeg', quality: 82 });
	made++;
}
await browser.close();
console.log(`og-images: wrote ${made} of ${jobs.length} cards to static/og/`);
