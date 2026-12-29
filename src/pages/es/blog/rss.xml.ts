import type { APIRoute } from 'astro';
import { buildRssResponse } from '../../../lib/blog';

export const GET: APIRoute = async ({ site }) => {
	return buildRssResponse('es', site?.toString());
};
