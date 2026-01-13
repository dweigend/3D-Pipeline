import { error, json } from '@sveltejs/kit';
import { generate3DModel, type MultiViewUrls } from '$lib/api/fal-client';
import type { RequestHandler } from './$types';

interface Generate3DRequest {
	imageUrl: string;
	lowPoly?: boolean;
	multiViewUrls?: MultiViewUrls;
}

export const POST: RequestHandler = async ({ request }) => {
	const body = (await request.json()) as Generate3DRequest;

	if (!body.imageUrl) {
		throw error(400, 'imageUrl is required');
	}

	try {
		const result = await generate3DModel(body.imageUrl, {
			lowPoly: body.lowPoly ?? false,
			multiViewUrls: body.multiViewUrls,
		});

		if (!result?.model_glb?.url) {
			console.error('Invalid result structure:', result);
			throw new Error('API returned invalid response - no model URL');
		}

		return json({
			success: true,
			modelUrl: result.model_glb.url,
			thumbnailUrl: result.thumbnail?.url,
			modelUrls: result.model_urls,
		});
	} catch (err) {
		console.error('3D generation error:', err);
		throw error(500, err instanceof Error ? err.message : '3D generation failed');
	}
};
