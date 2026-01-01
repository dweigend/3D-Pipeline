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
		const result = await generate3DModel(body.imageUrl, {
			lowPoly: body.lowPoly ?? false
		});

		return json({
			success: true,
			modelUrl: result.mesh.url,
			textures: result.textures
		});
	} catch (err) {
		console.error('3D generation error:', err);
		throw error(500, err instanceof Error ? err.message : '3D generation failed');
	}
};
