import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	const hasFalKey = !!process.env.FAL_KEY;

	return json({
		status: 'ok',
		timestamp: new Date().toISOString(),
		services: {
			fal: hasFalKey ? 'configured' : 'missing FAL_KEY'
		}
	});
};
