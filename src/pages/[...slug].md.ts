import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
	const entries = await getCollection('docs');
	return entries.map((entry) => ({
		params: { slug: entry.id },
		props: {
			title: entry.data.title,
			description: entry.data.description,
			body: entry.body ?? '',
		},
	}));
};

function cleanMdxBody(raw: string): string {
	return raw
		.replace(/\r\n/g, '\n')
		.replace(/^import\s+.*$/gm, '')
		.replace(/<style[\s\S]*?<\/style>/gi, '')
		.replace(/^\s*<[A-Z][A-Za-z0-9]*[^>]*\/>\s*$/gm, '')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

export const GET: APIRoute = ({ props }) => {
	const { title, description, body } = props as {
		title: string;
		description?: string;
		body: string;
	};

	const parts = [`# ${title}`];
	if (description) {
		parts.push('', description);
	}
	const cleanedBody = cleanMdxBody(body);
	if (cleanedBody) {
		parts.push('', cleanedBody);
	}

	return new Response(parts.join('\n'), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
		},
	});
};
