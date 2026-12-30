import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('src/content/blog/fr');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.mdx')).sort();

function stripNoise(text) {
	return text
		.replace(/<\/([a-z0-9_-]+):\d+>/gi, '/$1')
		.replace(/<#[0-9]+>/g, '')
		.replace(/<@&?[0-9]+>/g, '')
		.replace(/https?:\/\/\S+/g, '')
		.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]/gu, '')
		.replace(/`([^`]*)`/g, '$1')
		.replace(/\*\*([^*]+)\*\*/g, '$1')
		.replace(/\*([^*]+)\*/g, '$1')
		.replace(/\*/g, '')
		.replace(/__([^_]+)__/g, '$1')
		.replace(/~~([^~]+)~~/g, '$1')
		.replace(/\bRestez connectés[\s\S]*$/i, '')
		.replace(/\bUtilisez \/feedback[\s\S]*$/i, '')
		.replace(/\bL'équipe de développement\.?[\s\S]*$/i, '')
		.replace(/\bBonne (?:fin de )?(?:soirée|journée|nuit)\s*!*/gi, '')
		.replace(/\bD[ée]so(?:l[ée])? du ping(?: tardif)?\.?\s*/gi, '')
		.replace(/\bMerci pour votre soutien[\s\S]*$/i, '')
		.replace(/\s*!\s*$/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

function cleanTitle(rawTitle, body, file) {
	let t = stripNoise(rawTitle)
		.replace(/^Version\s*:\s*/i, 'Version ')
		.replace(/[.:!\s]+$/g, '')
		.trim();
	if (!t || t === '/' || t.startsWith('/ ') || t.length < 3) {
		const slugMatch = file.match(/^\d{4}-\d{2}-\d{2}-(.+)\.mdx$/);
		if (slugMatch && slugMatch[1] !== 'mise-a-jour') {
			t = slugMatch[1].replace(/-\d{10,}/g, '').replace(/-/g, ' ');
			t = t.charAt(0).toUpperCase() + t.slice(1);
		} else {
			const first = body
				.split('\n')
				.map((l) => stripNoise(l.replace(/^[-*#>\s]+/, '')))
				.find((l) => l.length > 5);
			t = first ? first.slice(0, 60) : 'Mise à jour';
		}
	}
	return t.replace(/[.:!\s]+$/g, '').replace(/\s+/g, ' ').trim();
}

function buildPoints(body, title) {
	const rawLines = body
		.split('\n')
		.map((l) => stripNoise(l.replace(/^[-*#>\s]+/, '')))
		.filter((l) => l.length > 4)
		.filter((l) => l.toLowerCase() !== title.toLowerCase())
		.filter((l) => !/^version\s*:?\s*\d/i.test(l) || l.length > 18);

	const norm = (s) => s.toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, ' ').trim();
	const normTitle = norm(title);

	const unique = [];
	for (const line of rawLines) {
		const cleaned = line
			.replace(/^version\s*:?\s*[\d.]+\s*:?\s*/i, '')
			.replace(/^[:\-–—•\s]+/, '')
			.replace(/[.\s!]+$/, '')
			.trim();
		if (!cleaned || cleaned.length < 4) continue;
		if (norm(cleaned) === normTitle) continue;
		if (!unique.some((u) => norm(u) === norm(cleaned))) {
			unique.push(cleaned);
		}
	}
	return unique;
}

function capitalizeStart(str) {
	if (!str) return str;
	return str.charAt(0).toUpperCase() + str.slice(1);
}

function buildExcerpt(title, category, points) {
	if (category !== 'maj') {
		const joined = points.slice(0, 2).join(' — ');
		return finalizeExcerpt(joined ? capitalizeStart(joined) : title);
	}

	if (points.length === 0) {
		return finalizeExcerpt('Améliorations et correctifs divers sur Lyxios.');
	}

	const first = points[0];
	if (points.length === 1) {
		return finalizeExcerpt(`${capitalizeStart(first)}.`);
	}

	const combined = `${capitalizeStart(first)} et ${lowercaseStart(points[1])}.`;
	if (combined.length <= 155) {
		return finalizeExcerpt(combined);
	}

	return finalizeExcerpt(`${capitalizeStart(first)}.`);
}

function lowercaseStart(str) {
	if (!str) return str;
	if (/^[A-Z]{2,}\b/.test(str)) return str;
	return str.charAt(0).toLowerCase() + str.slice(1);
}

function finalizeExcerpt(text) {
	let out = text.replace(/\s+/g, ' ').replace(/\.\.+$/, '.').trim();
	if (out.length > 158) {
		out = out.slice(0, 155).replace(/\s+\S*$/, '').replace(/[,;:\-–—\s]+$/, '') + '…';
	} else if (!/[.!?…]$/.test(out)) {
		out += '.';
	}
	return out;
}

let updated = 0;
const samples = [];

for (const file of files) {
	if (file === 'bienvenue-sur-le-blog.mdx') continue;
	const full = path.join(dir, file);
	const raw = fs.readFileSync(full, 'utf8');
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
	if (!match) continue;

	let fm = match[1];
	const body = match[2];

	const titleMatch = fm.match(/^title:\s*(.+)$/m);
	const catMatch = fm.match(/^category:\s*(\S+)/m);
	const rawTitle = titleMatch ? JSON.parse(titleMatch[1]) : file;
	const category = catMatch ? catMatch[1] : 'maj';

	const title = cleanTitle(rawTitle, body, file);
	const points = buildPoints(body, title);
	const excerpt = buildExcerpt(title, category, points);

	const nextFm = fm
		.replace(/^title:\s*.+$/m, `title: ${JSON.stringify(title)}`)
		.replace(/^excerpt:\s*.+$/m, `excerpt: ${JSON.stringify(excerpt)}`);

	const next = `---\n${nextFm}\n---\n${body}`;
	if (next !== raw) {
		fs.writeFileSync(full, next, 'utf8');
		updated += 1;
	}

	if (samples.length < 15) {
		samples.push({ file, title, excerpt });
	}
}

console.log(`Processed ${files.length - 1} posts, updated ${updated}.`);
for (const s of samples) {
	console.log(`- ${s.file}\n  title: ${s.title}\n  excerpt: ${s.excerpt}`);
}
