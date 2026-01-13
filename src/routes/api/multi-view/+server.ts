import { error, json } from '@sveltejs/kit';
import { generateMultiViews } from '$lib/api/fal-client';
import type { RequestHandler } from './$types';

interface MultiViewRequest {
	imageUrl: string;
}

export const POST: RequestHandler = async ({ request }) => {
	const body = (await request.json()) as MultiViewRequest;

	if (!body.imageUrl) {
		throw error(400, 'imageUrl is required');
	}

	try {
		const views = await generateMultiViews(body.imageUrl);

		if (!views?.front || !views?.right || !views?.back || !views?.left) {
			console.error('Invalid views structure:', views);
			throw new Error('API returned invalid response - missing view URLs');
		}

		return json({
			success: true,
			views,
		});
	} catch (err) {
		console.error('Multi-view generation error:', err);
		throw error(500, err instanceof Error ? err.message : 'Multi-view generation failed');
	}
};
