import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$env/dynamic/private';

export const GET: RequestHandler = async () => {
	const hasFalKey = !!env.FAL_KEY;

	return json({
		status: 'ok',
		timestamp: new Date().toISOString(),
		services: {
			fal: hasFalKey ? 'configured' : 'missing FAL_KEY'
		}
	});
};
