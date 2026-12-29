import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { parseFragment, serialize } from 'parse5';

const FOOTER_URL = 'https://lyxios.fr/footer';
const OUTPUT_PATH = resolve('src/generated/lyxios-footer.html');
const ORIGIN = 'https://lyxios.fr';
const CHEVRON_SVG =
	'<svg class="lyx-footer-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';

const FORBIDDEN_TAGS = new Set(['script', 'style', 'iframe', 'object', 'embed', 'link', 'meta']);
const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

function sanitizeUrl(value) {
	const trimmed = value.trim();
	if (!trimmed) return null;
	if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
		return `${ORIGIN}${trimmed}`;
	}
	if (trimmed.startsWith('#')) {
		return trimmed;
	}
	try {
		const parsed = new URL(trimmed, ORIGIN);
		if (SAFE_URL_PROTOCOLS.has(parsed.protocol)) {
			return trimmed.startsWith('http') || trimmed.startsWith('mailto:')
				? trimmed
				: parsed.toString();
		}
		return null;
	} catch {
		return null;
	}
}

function getAttr(node, name) {
	return node.attrs?.find((a) => a.name.toLowerCase() === name)?.value;
}

function sanitizeNode(node) {
	if (!node) return null;

	if (node.nodeName === '#text' || node.nodeName === '#comment') {
		return node;
	}

	if (node.tagName) {
		const tag = node.tagName.toLowerCase();
		if (FORBIDDEN_TAGS.has(tag)) {
			return null;
		}

		if (tag === 'i' && getAttr(node, 'data-lucide') === 'chevron-right') {
			const parsed = parseFragment(CHEVRON_SVG);
			return parsed.childNodes[0] ?? null;
		}

		const safeAttrs = [];
		for (const attr of node.attrs ?? []) {
			const name = attr.name.toLowerCase();
			if (name.startsWith('on') || name === 'srcdoc') {
				continue;
			}
			if (name === 'href' || name === 'src') {
				const safeUrl = sanitizeUrl(attr.value);
				if (safeUrl === null) {
					continue;
				}
				safeAttrs.push({ ...attr, value: safeUrl });
				continue;
			}
			safeAttrs.push(attr);
		}
		node.attrs = safeAttrs;

		if (tag === 'span' && getAttr(node, 'id') === 'year') {
			node.childNodes = [{ nodeName: '#text', value: String(new Date().getFullYear()), parentNode: node }];
			return node;
		}
	}

	if (Array.isArray(node.childNodes)) {
		const nextChildren = [];
		for (const child of node.childNodes) {
			const sanitized = sanitizeNode(child);
			if (sanitized) {
				nextChildren.push(sanitized);
			}
		}
		node.childNodes = nextChildren;
	}

	return node;
}

export function sanitizeFooterHtml(raw) {
	const fragment = parseFragment(raw);
	sanitizeNode(fragment);
	return serialize(fragment).trim();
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
