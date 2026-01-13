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

// Image generation types
export interface FluxInput {
	prompt: string;
	image_size?:
		| 'square_hd'
		| 'square'
		| 'portrait_4_3'
		| 'portrait_16_9'
		| 'landscape_4_3'
		| 'landscape_16_9';
	num_inference_steps?: number;
	guidance_scale?: number;
}

export interface FluxOutput {
	images: Array<{ url: string; content_type: string }>;
}

/**
 * Generate image from text prompt using FLUX
 */
export async function generateImage(
	prompt: string,
	options: {
		size?: FluxInput['image_size'];
		onProgress?: ProgressCallback;
	} = {}
): Promise<FluxOutput> {
	ensureFalConfig();
	const result = await fal.subscribe('fal-ai/flux/dev', {
		input: {
			prompt,
			image_size: options.size ?? 'square_hd',
			num_inference_steps: 28,
			guidance_scale: 3.5,
		} satisfies FluxInput,
		logs: true,
		onQueueUpdate: (update: QueueUpdate) => {
			if (options.onProgress) {
				const logs = update.logs?.map((l: { message: string }) => l.message) ?? [];
				options.onProgress(update.status as QueueStatus, logs);
			}
		},
	});

	return result.data as FluxOutput;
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
