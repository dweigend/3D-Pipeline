import { fal } from '@fal-ai/client';
import { env } from '$env/dynamic/private';

// Configure fal client lazily (env is only available during request handling)
let configured = false;
function ensureFalConfig() {
	if (!configured) {
		fal.config({ credentials: env.FAL_KEY });
		configured = true;
	}
}

// Types for Meshy v5 Remesh API
export type RemeshTopology = 'triangle' | 'quad';

export interface RemeshInput {
	model_url: string;
	target_polycount?: number;
	topology?: RemeshTopology;
	target_formats?: string[];
}

export interface RemeshOutput {
	model_glb: { url: string; file_size: number; file_name: string; content_type: string };
	model_urls: Record<
		string,
		{ url: string; file_size: number; file_name: string; content_type: string }
	>;
}

// Types for Hunyuan3D API
export interface Hunyuan3DInput {
	input_image_url: string;
	generate_type?: 'Normal' | 'LowPoly';
	enable_pbr?: boolean;
}

export interface ModelFile {
	url: string;
	content_type: string;
	file_name: string;
	file_size: number;
}

export interface Hunyuan3DOutput {
	model_glb: ModelFile;
	thumbnail: ModelFile;
	model_urls: {
		glb: ModelFile;
		fbx: ModelFile | null;
		obj: ModelFile | null;
		usdz: ModelFile | null;
	};
	seed: number | null;
}

export type QueueStatus = 'IN_QUEUE' | 'IN_PROGRESS' | 'COMPLETED';

export type ProgressCallback = (status: QueueStatus, logs?: string[]) => void;

interface QueueUpdate {
	status: string;
	logs?: Array<{ message: string }>;
}

/**
 * Generate 3D model from image using Hunyuan3D v3
 * @param imageUrl - URL of the source image
 * @param options - Generation options
 * @returns Generated mesh and textures
 */
export async function generate3DModel(
	imageUrl: string,
	options: {
		lowPoly?: boolean;
		onProgress?: ProgressCallback;
	} = {}
): Promise<Hunyuan3DOutput> {
	ensureFalConfig();
	const result = await fal.subscribe('fal-ai/hunyuan3d-v3/image-to-3d', {
		input: {
			input_image_url: imageUrl,
			generate_type: options.lowPoly ? 'LowPoly' : 'Normal',
			enable_pbr: true,
		} satisfies Hunyuan3DInput,
		logs: true,
		onQueueUpdate: (update: QueueUpdate) => {
			if (options.onProgress) {
				const logs = update.logs?.map((l: { message: string }) => l.message) ?? [];
				options.onProgress(update.status as QueueStatus, logs);
			}
		},
	});

	return result.data as Hunyuan3DOutput;
}

// GPT-Image 1.5 types
export type GPTImageSize = '1024x1024' | '1536x1024' | '1024x1536';
export type GPTImageQuality = 'low' | 'medium' | 'high';

export interface GPTImageInput {
	prompt: string;
	image_size?: GPTImageSize;
	quality?: GPTImageQuality;
	background?: 'auto' | 'transparent' | 'opaque';
	output_format?: 'jpeg' | 'png' | 'webp';
}

export interface GPTImageEditInput {
	prompt: string;
	image_urls: string[];
	image_size?: 'auto' | GPTImageSize;
	quality?: GPTImageQuality;
	input_fidelity?: 'low' | 'high';
	output_format?: 'jpeg' | 'png' | 'webp';
}

export interface GPTImageOutput {
	images: Array<{
		url: string;
		content_type: string;
		width: number;
		height: number;
	}>;
}

/** Suffix for 3D-optimized white background images */
const WHITE_BG_SUFFIX = ', isolated object on pure white background, product photography style';

/**
 * Generate image from text prompt using GPT-Image 1.5
 * Optimized for 3D reconstruction with solid white background
 */
export async function generateImageGPT(
	prompt: string,
	options: {
		size?: GPTImageSize;
		quality?: GPTImageQuality;
		onProgress?: ProgressCallback;
	} = {}
): Promise<GPTImageOutput> {
	ensureFalConfig();
	const result = await fal.subscribe('fal-ai/gpt-image-1.5', {
		input: {
			prompt: prompt + WHITE_BG_SUFFIX,
			image_size: options.size ?? '1024x1024',
			quality: options.quality ?? 'medium',
			background: 'opaque',
			output_format: 'png',
		} satisfies GPTImageInput,
		logs: true,
		onQueueUpdate: (update: QueueUpdate) => {
			if (options.onProgress) {
				const logs = update.logs?.map((l: { message: string }) => l.message) ?? [];
				options.onProgress(update.status as QueueStatus, logs);
			}
		},
	});

	return result.data as GPTImageOutput;
}

/**
 * Edit an existing image using GPT-Image 1.5 Edit
 * Maintains white background and original structure
 */
export async function editImageGPT(
	prompt: string,
	imageUrl: string,
	options: {
		quality?: GPTImageQuality;
		onProgress?: ProgressCallback;
	} = {}
): Promise<GPTImageOutput> {
	ensureFalConfig();
	const result = await fal.subscribe('fal-ai/gpt-image-1.5/edit', {
		input: {
			prompt: `${prompt}, maintain white background`,
			image_urls: [imageUrl],
			image_size: '1024x1024',
			quality: options.quality ?? 'medium',
			input_fidelity: 'high',
			output_format: 'png',
		} satisfies GPTImageEditInput,
		logs: true,
		onQueueUpdate: (update: QueueUpdate) => {
			if (options.onProgress) {
				const logs = update.logs?.map((l: { message: string }) => l.message) ?? [];
				options.onProgress(update.status as QueueStatus, logs);
			}
		},
	});

	return result.data as GPTImageOutput;
}

/**
 * Optimize mesh using Meshy v5 Remesh
 * @param modelUrl - URL of the source 3D model (GLB/OBJ/FBX)
 * @param options - Remesh options (polycount, topology)
 * @returns Optimized mesh URL and file size
 */
export async function remeshModel(
	modelUrl: string,
	options: {
		polycount?: number;
		topology?: RemeshTopology;
		onProgress?: ProgressCallback;
	} = {}
): Promise<RemeshOutput> {
	ensureFalConfig();
	const result = await fal.subscribe('fal-ai/meshy/v5/remesh', {
		input: {
			model_url: modelUrl,
			target_polycount: options.polycount ?? 30000,
			topology: options.topology ?? 'triangle',
			target_formats: ['glb'] as const,
		},
		logs: true,
		onQueueUpdate: (update: QueueUpdate) => {
			if (options.onProgress) {
				const logs = update.logs?.map((l: { message: string }) => l.message) ?? [];
				options.onProgress(update.status as QueueStatus, logs);
			}
		},
	});

	return result.data as RemeshOutput;
}
