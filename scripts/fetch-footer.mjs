import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const FOOTER_URL = 'https://lyxios.fr/footer';
const OUTPUT_PATH = resolve('src/generated/lyxios-footer.html');
const ORIGIN = 'https://lyxios.fr';
const CHEVRON_SVG =
	'<svg class="lyx-footer-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';

function sanitizeFooterHtml(raw) {
	return raw
		.replace(/<script\b[\s\S]*?<\/script>/gi, '')
		.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
		.replace(/\b(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '')
		.replace(/\b(href|src)="\/(?!\/)([^"]*)"/g, (_, attr, path) => `${attr}="${ORIGIN}/${path}"`)
		.replace(/\b(href|src)='\/(?!\/)([^']*)'/g, (_, attr, path) => `${attr}="${ORIGIN}/${path}"`)
		.replace(/<i\s+data-lucide="chevron-right"[^>]*><\/i>/g, CHEVRON_SVG)
		.replace(/<span id="year"><\/span>/g, String(new Date().getFullYear()))
		.trim();
}

async function run() {
	if (process.argv.includes('--normalize-local')) {
		const raw = await readFile(OUTPUT_PATH, 'utf8');
		await writeFile(OUTPUT_PATH, sanitizeFooterHtml(raw), 'utf8');
		console.log(`Footer local nettoyé et normalisé -> ${OUTPUT_PATH}`);
		return;
	}

	try {
		const res = await fetch(FOOTER_URL, {
			headers: {
				Accept: 'text/html',
				'User-Agent': 'Lyxios-Doc-Build/1.0 (Static Footer Sync)',
			},
			signal: AbortSignal.timeout(10000),
		});
		if (!res.ok) {
			throw new Error(`HTTP ${res.status} ${res.statusText}`);
		}
		const cleaned = sanitizeFooterHtml(await res.text());
		if (cleaned.length < 100 || !cleaned.includes('<footer')) {
			throw new Error('Le contenu téléchargé ne ressemble pas à un footer valide.');
		}
		await mkdir(dirname(OUTPUT_PATH), { recursive: true });
		await writeFile(OUTPUT_PATH, cleaned, 'utf8');
		console.log(`Footer synchronisé depuis ${FOOTER_URL} -> ${OUTPUT_PATH}`);
	} catch (err) {
		try {
			await readFile(OUTPUT_PATH, 'utf8');
			console.warn(
				`Impossible de récupérer ${FOOTER_URL} (${err.message}). Conservation du cache local.`,
			);
		} catch {
			await mkdir(dirname(OUTPUT_PATH), { recursive: true });
			await writeFile(
				OUTPUT_PATH,
				`<footer class="site-footer"><div class="container"><p class="text-secondary">&copy; 2025-${new Date().getFullYear()} Lyxios. Tous droits réservés.</p></div></footer>`,
				'utf8',
			);
			console.warn(
				`Impossible de récupérer ${FOOTER_URL} (${err.message}). Footer de secours généré.`,
			);
		}
	}
}

run();
