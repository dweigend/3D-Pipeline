import { error, json } from '@sveltejs/kit';
import { generateImage } from '$lib/api/fal-client';
import type { RequestHandler } from './$types';

interface TextToImageRequest {
	type: 'text';
	prompt: string;
}

interface ImageUploadRequest {
	type: 'upload';
	imageData: string;
}

type GenerateRequest = TextToImageRequest | ImageUploadRequest;

const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function validateBase64Image(dataUrl: string): boolean {
	if (!dataUrl.startsWith('data:image/')) return false;

	const mimeMatch = dataUrl.match(/^data:(image\/\w+);base64,/);
	if (!mimeMatch) return false;

	return ACCEPTED_MIME_TYPES.includes(mimeMatch[1]);
}

export const POST: RequestHandler = async ({ request }) => {
	const body = (await request.json()) as GenerateRequest;

	if (!body.type) {
		throw error(400, 'Missing request type');
	}

	try {
		if (body.type === 'text') {
			if (!body.prompt?.trim()) {
				throw error(400, 'Prompt is required');
			}

			const result = await generateImage(body.prompt.trim(), {
				size: 'square_hd',
			});

			return json({
				success: true,
				imageUrl: result.images[0].url,
			});
		}

		if (body.type === 'upload') {
			if (!body.imageData || !validateBase64Image(body.imageData)) {
				throw error(400, 'Invalid image data. Accepted formats: JPG, PNG, WebP');
			}

			// fal.ai accepts base64 data URLs directly
			return json({
				success: true,
				imageUrl: body.imageData,
			});
		}

		throw error(400, 'Invalid request type');
	} catch (err) {
		console.error('Generate API error:', err);
		if (err && typeof err === 'object' && 'status' in err) {
			throw err; // Re-throw SvelteKit errors
		}
		throw error(500, err instanceof Error ? err.message : 'Generation failed');
	}
};
