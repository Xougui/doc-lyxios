import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';
import { z } from 'astro/zod';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema(),
	}),
	i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
	blog: defineCollection({
		loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
		schema: z.object({
			title: z.string(),
			date: z.coerce.date(),
			lastUpdated: z.coerce.date().optional(),
			featured: z.boolean().default(false),
			draft: z.boolean().default(false),
			authors: z.array(z.string()).default(['xougui']),
			category: z.enum(['actualites', 'maj']).default('actualites'),
			excerpt: z.string(),
			cover: z.string().optional(),
		}),
	}),
};
