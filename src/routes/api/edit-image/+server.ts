import { error, json } from '@sveltejs/kit';
import { editImageGPT } from '$lib/api/fal-client';
import type { RequestHandler } from './$types';

interface EditImageRequest {
	prompt: string;
	imageUrl: string;
}

export const POST: RequestHandler = async ({ request }) => {
	const body = (await request.json()) as EditImageRequest;

	if (!body.prompt?.trim()) {
		throw error(400, 'Prompt is required');
	}

	if (!body.imageUrl?.trim()) {
		throw error(400, 'Image URL is required');
	}

	try {
		const result = await editImageGPT(body.prompt.trim(), body.imageUrl.trim());

		return json({
			success: true,
			imageUrl: result.images[0].url,
		});
	} catch (err) {
		console.error('Edit image API error:', err);
		if (err && typeof err === 'object' && 'status' in err) {
			throw err;
		}
		throw error(500, err instanceof Error ? err.message : 'Image editing failed');
	}
};
