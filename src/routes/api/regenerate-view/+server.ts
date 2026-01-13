import { error, json } from '@sveltejs/kit';
import { type GeneratedViewId, type MultiViewModel, regenerateView } from '$lib/api/fal-client';
import type { RequestHandler } from './$types';

interface RegenerateViewRequest {
	sourceImageUrl: string;
	viewId: GeneratedViewId;
	model: MultiViewModel;
}

export const POST: RequestHandler = async ({ request }) => {
	const body = (await request.json()) as RegenerateViewRequest;

	if (!body.sourceImageUrl) {
		throw error(400, 'sourceImageUrl is required');
	}
	if (!body.viewId) {
		throw error(400, 'viewId is required');
	}
	if (!body.model) {
		throw error(400, 'model is required');
	}

	const validViewIds: GeneratedViewId[] = ['back', 'left', 'right'];
	if (!validViewIds.includes(body.viewId)) {
		throw error(400, `viewId must be one of: ${validViewIds.join(', ')}`);
	}

	try {
		const viewUrl = await regenerateView(body.sourceImageUrl, body.viewId, body.model);

		return json({
			success: true,
			viewId: body.viewId,
			viewUrl,
		});
	} catch (err) {
		console.error('View regeneration error:', err);
		throw error(500, err instanceof Error ? err.message : 'View regeneration failed');
	}
};
