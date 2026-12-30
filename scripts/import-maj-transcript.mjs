import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse } from 'parse5';

const INPUT_PATH = resolve(process.argv[2] ?? 'transcript-mises-a-jour.html');
const OUTPUT_DIR = resolve('src/content/blog/fr');

function getAttr(node, name) {
	return node.attrs?.find((a) => a.name === name)?.value ?? '';
}

function hasClass(node, cls) {
	return getAttr(node, 'class').split(/\s+/).includes(cls);
}

function findAll(node, predicate, out = []) {
	if (predicate(node)) out.push(node);
	if (Array.isArray(node.childNodes)) {
		for (const child of node.childNodes) findAll(child, predicate, out);
	}
	return out;
}

function findFirst(node, predicate) {
	if (predicate(node)) return node;
	if (Array.isArray(node.childNodes)) {
		for (const child of node.childNodes) {
			const res = findFirst(child, predicate);
			if (res) return res;
		}
	}
	return null;
}

function nodeToMarkdown(node) {
	if (!node) return '';
	if (node.nodeName === '#text') return node.value;
	if (node.nodeName === '#comment') return '';

	const tag = node.tagName?.toLowerCase();
	if (!tag) {
		return (node.childNodes ?? []).map(nodeToMarkdown).join('');
	}

	if (hasClass(node, 'mention') || hasClass(node, 'chatlog__reference-edited-timestamp')) {
		return '';
	}
	if (tag === 'img') {
		const alt = getAttr(node, 'alt');
		return alt && alt !== 'Emoji' ? alt : '';
	}
	if (hasClass(node, 'pre-inline') || tag === 'code') {
		const inner = (node.childNodes ?? []).map(nodeToMarkdown).join('').trim();
		return inner ? `\`${inner}\`` : '';
	}
	if (tag === 'pre') {
		const inner = (node.childNodes ?? []).map(nodeToMarkdown).join('').trim();
		return inner ? `\n\`\`\`\n${inner}\n\`\`\`\n` : '';
	}
	if (tag === 'strong' || tag === 'b') {
		const inner = (node.childNodes ?? []).map(nodeToMarkdown).join('').trim();
		return inner ? `**${inner}**` : '';
	}
	if (tag === 'em' || tag === 'i') {
		const inner = (node.childNodes ?? []).map(nodeToMarkdown).join('').trim();
		return inner ? `*${inner}*` : '';
	}
	if (tag === 'a') {
		const href = getAttr(node, 'href');
		const inner = (node.childNodes ?? []).map(nodeToMarkdown).join('').trim();
		if (href && inner && href.startsWith('http')) return `[${inner}](${href})`;
		return inner;
	}
	if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
		const inner = (node.childNodes ?? []).map(nodeToMarkdown).join('').trim();
		return inner ? `\n## ${inner}\n` : '';
	}
	if (tag === 'li') {
		const inner = (node.childNodes ?? []).map(nodeToMarkdown).join('').trim();
		return inner ? `- ${inner}\n` : '';
	}
	if (tag === 'ul' || tag === 'ol') {
		return `\n${(node.childNodes ?? []).map(nodeToMarkdown).join('')}\n`;
	}
	if (tag === 'br') {
		return '\n';
	}
	return (node.childNodes ?? []).map(nodeToMarkdown).join('');
}

function parseDate(raw) {
	const match = raw.match(/(\d{2})-(\d{2})-(\d{4})/);
	if (!match) return null;
	return `${match[3]}-${match[2]}-${match[1]}`;
}

function extractFrenchOnly(md) {
	const usIdx = md.search(/🇺🇸\s*:/);
	let text = usIdx !== -1 ? md.slice(0, usIdx) : md;
	text = text.replace(/🇫🇷\s*:\s*/g, '');
	return text
		.replace(/\r\n/g, '\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

function slugify(text) {
	return text
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60);
}

function yamlStr(val) {
	return JSON.stringify(val.replace(/\s+/g, ' ').trim());
}

async function run() {
	const html = await readFile(INPUT_PATH, 'utf8');
	const doc = parse(html);
	const groups = findAll(doc, (n) => n.tagName === 'div' && hasClass(n, 'chatlog__message-group'));

	await mkdir(OUTPUT_DIR, { recursive: true });
	const usedSlugs = new Set();
	let count = 0;

	for (const group of groups) {
		const tsNode = findFirst(group, (n) => hasClass(n, 'chatlog__timestamp'));
		const contentNode = findFirst(group, (n) => hasClass(n, 'chatlog__markdown-preserve'));
		if (!tsNode || !contentNode) continue;

		const date = parseDate(nodeToMarkdown(tsNode).trim());
		if (!date) continue;

		const rawMd = nodeToMarkdown(contentNode);
		const frenchMd = extractFrenchOnly(rawMd);
		if (!frenchMd || frenchMd.length < 15) continue;

		const hMatch = frenchMd.match(/^##\s+(.+)$/m);
		const firstLine = frenchMd.split('\n').find((l) => l.trim().length > 0) ?? 'Mise à jour';
		const title = (hMatch ? hMatch[1] : firstLine.replace(/^[-*]\s*/, '')).replace(/[`*]/g, '').trim().slice(0, 90);

		const body = hMatch
			? frenchMd.replace(/^##\s+.+\n?/, '').trim()
			: frenchMd;

		if (!body) continue;

		const excerpt = body
			.replace(/[#*_`[\]]/g, '')
			.replace(/\s+/g, ' ')
			.trim()
			.slice(0, 160);

		let slug = `${date}-${slugify(title) || 'mise-a-jour'}`;
		let i = 2;
		while (usedSlugs.has(slug)) {
			slug = `${date}-${slugify(title) || 'mise-a-jour'}-${i}`;
			i += 1;
		}
		usedSlugs.add(slug);

		const mdx = `---
title: ${yamlStr(title)}
date: ${date}
category: maj
authors:
  - xougui
excerpt: ${yamlStr(excerpt)}
---

${body}
`;
		await writeFile(resolve(OUTPUT_DIR, `${slug}.mdx`), mdx, 'utf8');
		count += 1;
	}

	console.log(`${count} article(s) importé(s) dans ${OUTPUT_DIR}`);
}

run();
