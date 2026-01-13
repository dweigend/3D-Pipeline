import { error, json } from '@sveltejs/kit';
import { type RemeshTopology, remeshModel } from '$lib/api/fal-client';
import type { RequestHandler } from './$types';

interface RemeshRequest {
	modelUrl: string;
	polycount?: number;
	topology?: RemeshTopology;
}

export const POST: RequestHandler = async ({ request }) => {
	const body = (await request.json()) as RemeshRequest;

	if (!body.modelUrl) {
		throw error(400, 'modelUrl is required');
	}

	if (body.polycount !== undefined && (body.polycount < 100 || body.polycount > 300000)) {
		throw error(400, 'polycount must be between 100 and 300,000');
	}

	try {
		const result = await remeshModel(body.modelUrl, {
			polycount: body.polycount,
			topology: body.topology,
		});

		return json({
			success: true,
			modelUrl: result.model_glb.url,
			fileSize: result.model_glb.file_size,
			modelUrls: result.model_urls,
		});
	} catch (err) {
		console.error('Remesh error:', err);
		throw error(500, err instanceof Error ? err.message : 'Mesh optimization failed');
	}
};
