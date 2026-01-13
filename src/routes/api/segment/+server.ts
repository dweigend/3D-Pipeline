import { error, json } from '@sveltejs/kit';
import { segmentModel } from '$lib/api/fal-client';
import type { RequestHandler } from './$types';

interface SegmentRequest {
	modelUrl: string;
}

export const POST: RequestHandler = async ({ request }) => {
	const body = (await request.json()) as SegmentRequest;

	if (!body.modelUrl) {
		throw error(400, 'modelUrl is required');
	}

	try {
		const result = await segmentModel(body.modelUrl);

		return json({
			success: true,
			parts: result.parts,
			bestIndex: result.bestIndex,
			seed: result.seed,
		});
	} catch (err) {
		console.error('Segmentation error:', err);
		throw error(500, err instanceof Error ? err.message : 'Model segmentation failed');
	}
};
