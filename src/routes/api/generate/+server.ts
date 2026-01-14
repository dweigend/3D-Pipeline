import { error, json } from '@sveltejs/kit';
import { editImageGPT, generateImageGPT } from '$lib/api/fal-client';
import type { RequestHandler } from './$types';

interface TextToImageRequest {
	type: 'text';
	prompt: string;
}

interface ImageUploadRequest {
	type: 'upload';
	imageData: string;
}

interface EditWithReferencesRequest {
	type: 'edit';
	prompt: string;
	imageUrls: string[];
}

type GenerateRequest = TextToImageRequest | ImageUploadRequest | EditWithReferencesRequest;

const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function validateBase64Image(dataUrl: string): boolean {
	if (!dataUrl.startsWith('data:image/')) return false;

	const mimeMatch = dataUrl.match(/^data:(image\/\w+);base64,/);
	if (!mimeMatch) return false;

	return ACCEPTED_MIME_TYPES.includes(mimeMatch[1]);
}

function isValidImageUrl(url: string): boolean {
	// Accept base64 data URLs or http(s) URLs
	if (url.startsWith('data:image/')) {
		return validateBase64Image(url);
	}
	return url.startsWith('http://') || url.startsWith('https://');
}

export const POST: RequestHandler = async ({ request }) => {
	const body = (await request.json()) as GenerateRequest;

	if (!body.type) {
		throw error(400, 'Missing request type');
	}

	try {
		// Type: text - Generate from prompt only
		if (body.type === 'text') {
			if (!body.prompt?.trim()) {
				throw error(400, 'Prompt is required');
			}

			const result = await generateImageGPT(body.prompt.trim());

			return json({
				success: true,
				imageUrl: result.images[0].url,
			});
		}

		// Type: upload - Just validate and return the image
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

		// Type: edit - Edit with reference images
		if (body.type === 'edit') {
			if (!body.prompt?.trim()) {
				throw error(400, 'Prompt is required');
			}

			if (!body.imageUrls?.length) {
				throw error(400, 'At least one reference image is required');
			}

			// Validate all image URLs
			for (const url of body.imageUrls) {
				if (!isValidImageUrl(url)) {
					throw error(400, 'Invalid image URL format');
				}
			}

			const result = await editImageGPT(body.prompt.trim(), body.imageUrls);

			return json({
				success: true,
				imageUrl: result.images[0].url,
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
