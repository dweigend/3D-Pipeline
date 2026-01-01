import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { generate3DModel } from '$lib/api/fal-client';

interface Generate3DRequest {
	imageUrl: string;
	lowPoly?: boolean;
}

export const POST: RequestHandler = async ({ request }) => {
	const body = (await request.json()) as Generate3DRequest;

	if (!body.imageUrl) {
		throw error(400, 'imageUrl is required');
	}

	try {
		console.log('Starting 3D generation for:', body.imageUrl);
		const result = await generate3DModel(body.imageUrl, {
			lowPoly: body.lowPoly ?? false
		});
		console.log('3D generation result:', JSON.stringify(result, null, 2));

		if (!result?.model_glb?.url) {
			console.error('Invalid result structure:', result);
			throw new Error('API returned invalid response - no model URL');
		}

		return json({
			success: true,
			modelUrl: result.model_glb.url,
			thumbnailUrl: result.thumbnail?.url,
			modelUrls: result.model_urls
		});
	} catch (err) {
		console.error('3D generation error:', err);
		throw error(500, err instanceof Error ? err.message : '3D generation failed');
	}
};
