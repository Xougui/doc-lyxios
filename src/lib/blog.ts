import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogLocale = 'fr' | 'en' | 'es';
export type BlogCategory = 'actualites' | 'maj';
export type BlogEntry = CollectionEntry<'blog'>;

export const BLOG_CATEGORIES: Record<BlogCategory, string> = {
	actualites: "Fil d'actualité",
	maj: 'Mise à jour',
};

export interface BlogAuthorInfo {
	name: string;
	title: Record<BlogLocale, string>;
	url?: string;
	avatar?: string;
	discordId?: string;
}

export const BLOG_AUTHORS: Record<string, BlogAuthorInfo> = {
	xougui: {
		name: 'Xougui',
		title: {
			fr: 'Créateur de Lyxios',
			en: 'Creator of Lyxios',
			es: 'Creador de Lyxios',
		},
		url: 'https://github.com/Xougui',
		avatar: 'https://github.com/Xougui.png',
		discordId: '946098490654740580',
	},
};

const STAFF_API_URL = 'https://api-lyxios.xouxou-hosting.fr/api/v1/staff';
const avatarCache = new Map<string, { avatar?: string; decoration?: string; expiresAt: number }>();

export async function resolveAuthorAvatar(
	author: BlogAuthorInfo,
): Promise<{ avatar?: string; decoration?: string }> {
	if (!author.discordId) return { avatar: author.avatar };

	const cached = avatarCache.get(author.discordId);
	if (cached && cached.expiresAt > Date.now()) {
		return { avatar: cached.avatar ?? author.avatar, decoration: cached.decoration };
	}

	try {
		const res = await fetch(STAFF_API_URL, { signal: AbortSignal.timeout(3000) });
		if (res.ok) {
			const data = await res.json();
			const members: Array<{
				id?: string;
				user_id?: string;
				avatar_url?: string;
				avatar_decoration_url?: string;
			}> = Array.isArray(data) ? data : (data.members ?? data.staff ?? []);
			const match = members.find((m) => String(m.id ?? m.user_id ?? '') === author.discordId);
			if (match?.avatar_url || match?.avatar_decoration_url) {
				const resolved = {
					avatar: match.avatar_url ?? author.avatar,
					decoration: match.avatar_decoration_url,
				};
				avatarCache.set(author.discordId, {
					...resolved,
					expiresAt: Date.now() + 5 * 60 * 1000,
				});
				return resolved;
			}
		}
	} catch {
		return { avatar: author.avatar };
	}

	return { avatar: author.avatar };
}

export interface BlogStrings {
	title: string;
	subtitle: string;
	allTags: string;
	featured: string;
	readArticle: string;
	backToBlog: string;
	backToDocs: string;
	home: string;
	docs: string;
	blog: string;
	rss: string;
	rssDescription: string;
	minRead: string;
	words: string;
	updatedOn: string;
	empty: string;
	previous: string;
	next: string;
	noResults: string;
	toggleTheme: string;
	langLabel: string;
}

export const BLOG_STRINGS: Record<BlogLocale, BlogStrings> = {
	fr: {
		title: 'Blog Lyxios',
		subtitle: 'Mises à jour du bot, nouveautés, guides et notes de développement.',
		allTags: 'Tous',
		featured: 'À la une',
		readArticle: "Lire l'article",
		backToBlog: 'Retour au blog',
		backToDocs: 'Documentation',
		home: 'Accueil',
		docs: 'Documentation',
		blog: 'Blog',
		rss: 'Flux RSS',
		rssDescription: 'Actualités, mises à jour et notes de développement de Lyxios.',
		minRead: 'min de lecture',
		words: 'mots',
		updatedOn: 'Mis à jour le',
		empty: 'Aucun article publié pour le moment.',
		previous: 'Article précédent',
		next: 'Article suivant',
		noResults: 'Aucun article pour cette étiquette.',
		toggleTheme: 'Changer de thème',
		langLabel: 'Français',
	},
	en: {
		title: 'Lyxios Blog',
		subtitle: 'Bot updates, new features, guides, and development notes.',
		allTags: 'All',
		featured: 'Featured',
		readArticle: 'Read article',
		backToBlog: 'Back to blog',
		backToDocs: 'Documentation',
		home: 'Home',
		docs: 'Documentation',
		blog: 'Blog',
		rss: 'RSS Feed',
		rssDescription: 'News, updates, and development notes from Lyxios.',
		minRead: 'min read',
		words: 'words',
		updatedOn: 'Updated on',
		empty: 'No posts published yet.',
		previous: 'Previous post',
		next: 'Next post',
		noResults: 'No posts match this tag.',
		toggleTheme: 'Toggle theme',
		langLabel: 'English',
	},
	es: {
		title: 'Blog de Lyxios',
		subtitle: 'Actualizaciones del bot, novedades, guías y notas de desarrollo.',
		allTags: 'Todos',
		featured: 'Destacado',
		readArticle: 'Leer artículo',
		backToBlog: 'Volver al blog',
		backToDocs: 'Documentación',
		home: 'Inicio',
		docs: 'Documentación',
		blog: 'Blog',
		rss: 'Feed RSS',
		rssDescription: 'Novedades, actualizaciones y notas de desarrollo de Lyxios.',
		minRead: 'min de lectura',
		words: 'palabras',
		updatedOn: 'Actualizado el',
		empty: 'Aún no hay artículos publicados.',
		previous: 'Artículo anterior',
		next: 'Siguiente artículo',
		noResults: 'No hay artículos para esta etiqueta.',
		toggleTheme: 'Cambiar tema',
		langLabel: 'Español',
	},
};

export function getBlogBasePath(locale: BlogLocale): string {
	return locale === 'fr' ? '/blog' : `/${locale}/blog`;
}

export function getHomePath(locale: BlogLocale): string {
	return locale === 'fr' ? '/' : `/${locale}/`;
}

export function getDocsPath(locale: BlogLocale): string {
	return locale === 'fr' ? '/guides/modules/' : `/${locale}/guides/modules/`;
}

export function getPostSlug(entry: BlogEntry): string {
	const parts = entry.id.split('/');
	const filename = parts.length > 1 ? parts.slice(1).join('/') : parts[0];
	return filename.replace(/\.(md|mdx)$/i, '');
}

export function getPostUrl(entry: BlogEntry, locale: BlogLocale): string {
	return `${getBlogBasePath(locale)}/${getPostSlug(entry)}/`;
}

function compareVersions(a?: string, b?: string): number {
	if (!a && !b) return 0;
	if (!a) return -1;
	if (!b) return 1;
	const pa = a.replace(/^v/i, '').split('.').map((n) => Number.parseInt(n, 10) || 0);
	const pb = b.replace(/^v/i, '').split('.').map((n) => Number.parseInt(n, 10) || 0);
	const len = Math.max(pa.length, pb.length);
	for (let i = 0; i < len; i++) {
		if ((pa[i] ?? 0) !== (pb[i] ?? 0)) {
			return (pa[i] ?? 0) - (pb[i] ?? 0);
		}
	}
	return 0;
}

export async function getBlogPosts(locale: BlogLocale): Promise<BlogEntry[]> {
	const all = await getCollection('blog', (entry) => {
		if (!entry.id.startsWith(`${locale}/`)) return false;
		if (entry.data.draft && import.meta.env.PROD) return false;
		return true;
	});
	return all.sort((a, b) => {
		const dateDiff = b.data.date.getTime() - a.data.date.getTime();
		if (dateDiff !== 0) return dateDiff;
		return compareVersions(b.data.version, a.data.version);
	});
}

export function getWordCount(body?: string): number {
	if (!body) return 0;
	const clean = body
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/[#*_`~>\[\]()!]/g, ' ')
		.trim();
	if (!clean) return 0;
	return clean.split(/\s+/).length;
}

export function getReadingTime(body?: string): number {
	const words = getWordCount(body);
	return Math.max(1, Math.ceil(words / 200));
}

export function formatBlogDate(date: Date, locale: BlogLocale): string {
	return new Intl.DateTimeFormat(locale, {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	}).format(date);
}

export function formatShortDate(date: Date, locale: BlogLocale): string {
	return new Intl.DateTimeFormat(locale, {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	}).format(date);
}

export function slugifyTag(tag: string): string {
	return tag
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

export function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;');
}

export function renderInlineMarkdown(text: string): string {
	return escapeHtml(text)
		.replace(/`([^`]+)`/g, '<code>$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
		.replace(/\*([^*]+)\*/g, '<em>$1</em>')
		.replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g, '<a href="$2">$1</a>');
}

export function stripInlineMarkdown(text: string): string {
	return text
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
		.replace(/`([^`]+)`/g, '$1')
		.replace(/\*\*([^*]+)\*\*/g, '$1')
		.replace(/\*([^*]+)\*/g, '$1');
}

function markdownToHtml(markdown: string): string {
	const lines = markdown.replace(/\r\n/g, '\n').split('\n');
	const out: string[] = [];
	let inList = false;

	const inline = (text: string) =>
		escapeHtml(text)
			.replace(/`([^`]+)`/g, '<code>$1</code>')
			.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
			.replace(/\*([^*]+)\*/g, '<em>$1</em>')
			.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>');

	const closeList = () => {
		if (inList) {
			out.push('</ul>');
			inList = false;
		}
	};

	for (const rawLine of lines) {
		const line = rawLine.trim();
		if (!line) {
			closeList();
			continue;
		}
		if (line.startsWith('### ')) {
			closeList();
			out.push(`<h3>${inline(line.slice(4))}</h3>`);
		} else if (line.startsWith('## ')) {
			closeList();
			out.push(`<h2>${inline(line.slice(3))}</h2>`);
		} else if (line.startsWith('# ')) {
			closeList();
			out.push(`<h1>${inline(line.slice(2))}</h1>`);
		} else if (line.startsWith('- ') || line.startsWith('* ')) {
			if (!inList) {
				out.push('<ul>');
				inList = true;
			}
			out.push(`<li>${inline(line.slice(2))}</li>`);
		} else {
			closeList();
			out.push(`<p>${inline(line)}</p>`);
		}
	}

	closeList();
	return out.join('\n');
}

export async function buildRssResponse(locale: BlogLocale, siteUrl = 'https://doc.lyxios.fr'): Promise<Response> {
	const strings = BLOG_STRINGS[locale];
	const posts = await getBlogPosts(locale);
	const base = siteUrl.replace(/\/$/, '');
	const blogUrl = `${base}${getBlogBasePath(locale)}/`;
	const feedUrl = `${base}${getBlogBasePath(locale)}/rss.xml`;

	const items = posts
		.map((post) => {
			const link = `${base}${getPostUrl(post, locale)}`;
			const categoryLabel = BLOG_CATEGORIES[post.data.category] ?? post.data.category;
			const categories = `<category>${escapeXml(categoryLabel)}</category>`;
			const defaultCover =
				post.data.category === 'maj' ? '/blog/default-maj.png' : '/blog/default-actualites.png';
			const rawCover = post.data.cover ?? defaultCover;
			const coverUrl = rawCover.startsWith('http') ? rawCover : `${base}${rawCover.startsWith('/') ? '' : '/'}${rawCover}`;
			const coverExt = coverUrl.split('?')[0].split('.').pop()?.toLowerCase() ?? 'svg';
			const coverMime =
				coverExt === 'png'
					? 'image/png'
					: coverExt === 'jpg' || coverExt === 'jpeg'
						? 'image/jpeg'
						: coverExt === 'webp'
							? 'image/webp'
							: 'image/svg+xml';
			const fullHtml = markdownToHtml(post.body ?? post.data.excerpt);
			const cdataHtml = fullHtml.replace(/]]>/g, ']]]]><![CDATA[>');
			return `
		<item>
			<title>${escapeXml(post.data.title)}</title>
			<link>${escapeXml(link)}</link>
			<guid isPermaLink="true">${escapeXml(link)}</guid>
			<pubDate>${post.data.date.toUTCString()}</pubDate>
			<description>${escapeXml(post.data.excerpt)}</description>
			<enclosure url="${escapeXml(coverUrl)}" type="${coverMime}" length="0" />
			<media:content url="${escapeXml(coverUrl)}" type="${coverMime}" medium="image" />
			<content:encoded><![CDATA[${cdataHtml}]]></content:encoded>
			${categories}
		</item>`;
		})
		.join('');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:media="http://search.yahoo.com/mrss/">
	<channel>
		<title>${escapeXml(strings.title)}</title>
		<link>${escapeXml(blogUrl)}</link>
		<description>${escapeXml(strings.rssDescription)}</description>
		<language>${locale}</language>
		<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
		<lastBuildDate>${(posts[0]?.data.date ?? new Date()).toUTCString()}</lastBuildDate>${items}
	</channel>
</rss>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
