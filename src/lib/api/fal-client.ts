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

// Types for Hunyuan-Part (3D Segmentation) API
export interface SegmentMesh {
	url: string;
	file_size: number;
	file_name: string;
	content_type: string;
}

export interface HunyuanPartInput {
	model_file_url: string;
	point_prompt_x?: number;
	point_prompt_y?: number;
	point_prompt_z?: number;
	point_num?: number;
	use_normal?: boolean;
	noise_std?: number;
	seed?: number;
}

export interface HunyuanPartOutput {
	segmented_mesh: SegmentMesh;
	mask_1_mesh: SegmentMesh;
	mask_2_mesh: SegmentMesh;
	mask_3_mesh: SegmentMesh;
	best_mask_index: number;
	iou_scores: number[];
	seed: number;
}

export interface SegmentedPart {
	url: string;
	iouScore: number;
	index: number;
}

export interface SegmentationResult {
	parts: SegmentedPart[];
	bestIndex: number;
	seed: number;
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

/** Extended input for Hunyuan3D with multi-view support */
export interface Hunyuan3DInputV3 extends Hunyuan3DInput {
	back_image_url?: string;
	left_image_url?: string;
	right_image_url?: string;
}

/**
 * Generate 3D model from image using Hunyuan3D v3
 * @param imageUrl - URL of the source image (front view)
 * @param options - Generation options including optional multi-view URLs
 * @returns Generated mesh and textures
 */
export async function generate3DModel(
	imageUrl: string,
	options: {
		lowPoly?: boolean;
		multiViewUrls?: MultiViewUrls;
		onProgress?: ProgressCallback;
	} = {}
): Promise<Hunyuan3DOutput> {
	ensureFalConfig();

	const input: Hunyuan3DInputV3 = {
		input_image_url: imageUrl,
		generate_type: options.lowPoly ? 'LowPoly' : 'Normal',
		enable_pbr: true,
	};

	// Add multi-view images if provided
	if (options.multiViewUrls) {
		input.back_image_url = options.multiViewUrls.back;
		input.left_image_url = options.multiViewUrls.left;
		input.right_image_url = options.multiViewUrls.right;
	}

	const result = await fal.subscribe('fal-ai/hunyuan3d-v3/image-to-3d', {
		input,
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

/**
 * Generate image from text prompt using GPT-Image 1.5
 * Prompt should include all style/suffix from PromptBuilder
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
			prompt,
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
 * Supports multiple reference images for style consistency
 * First image = composition reference, additional = style references
 */
export async function editImageGPT(
	prompt: string,
	imageUrls: string | string[],
	options: {
		quality?: GPTImageQuality;
		inputFidelity?: 'low' | 'high';
		onProgress?: ProgressCallback;
	} = {}
): Promise<GPTImageOutput> {
	ensureFalConfig();

	// Normalize to array
	const urls = Array.isArray(imageUrls) ? imageUrls : [imageUrls];

	const result = await fal.subscribe('fal-ai/gpt-image-1.5/edit', {
		input: {
			prompt,
			image_urls: urls,
			image_size: '1024x1024',
			quality: options.quality ?? 'medium',
			input_fidelity: options.inputFidelity ?? 'high',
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

// Multi-View types for Flux 2 LoRA Multiple Angles
export interface MultiViewInput {
	image_urls: string[];
	horizontal_angle?: number;
	vertical_angle?: number;
	zoom?: number;
	image_size?: { width: number; height: number };
	guidance_scale?: number;
	num_inference_steps?: number;
	output_format?: 'png' | 'jpeg' | 'webp';
}

export interface MultiViewImage {
	url: string;
	content_type?: string;
	width?: number;
	height?: number;
}

export interface MultiViewOutput {
	images: MultiViewImage[];
	seed: number;
}

export interface MultiViewUrls {
	front: string;
	right: string;
	back: string;
	left: string;
}

// Multi-View v3 Types
export type MultiViewModel = 'qwen' | 'nano-banana';
export type GeneratedViewId = 'back' | 'left' | 'right';

/** View angles for Hunyuan3D-compatible multi-view (only 3 generated, front is original) */
const VIEW_ANGLES_V3 = {
	back: { azimuth: 180, elevation: 0 },
	left: { azimuth: 270, elevation: 0 },
	right: { azimuth: 90, elevation: 0 },
} as const;

/** Rotation angles for 4-view generation (v1 - Flux LoRA) */
const VIEW_ANGLES = {
	front: 0,
	right: 90,
	back: 180,
	left: 270,
} as const;

/**
 * Generate a single rotated view using Flux 2 LoRA Multiple Angles
 */
async function generateRotatedView(
	imageUrl: string,
	angle: number,
	onProgress?: ProgressCallback
): Promise<string> {
	ensureFalConfig();
	const result = await fal.subscribe('fal-ai/flux-2-lora-gallery/multiple-angles', {
		input: {
			image_urls: [imageUrl],
			horizontal_angle: angle,
			vertical_angle: 0,
			zoom: 5,
			image_size: { width: 1024, height: 1024 },
			guidance_scale: 2.5,
			num_inference_steps: 40,
			output_format: 'png',
		} satisfies MultiViewInput,
		logs: true,
		onQueueUpdate: (update: QueueUpdate) => {
			if (onProgress) {
				const logs = update.logs?.map((l: { message: string }) => l.message) ?? [];
				onProgress(update.status as QueueStatus, logs);
			}
		},
	});

	const data = result.data as MultiViewOutput;
	return data.images[0].url;
}

/**
 * Generate 4 views (front, right, back, left) from a single image
 * Uses Flux 2 LoRA Multiple Angles for parametric rotation
 * @deprecated Use generateMultiViewsV3 instead
 */
export async function generateMultiViews(
	imageUrl: string,
	options: {
		onProgress?: ProgressCallback;
	} = {}
): Promise<MultiViewUrls> {
	const [front, right, back, left] = await Promise.all([
		generateRotatedView(imageUrl, VIEW_ANGLES.front, options.onProgress),
		generateRotatedView(imageUrl, VIEW_ANGLES.right),
		generateRotatedView(imageUrl, VIEW_ANGLES.back),
		generateRotatedView(imageUrl, VIEW_ANGLES.left),
	]);

	return { front, right, back, left };
}

// ============================================================================
// Multi-View v3 Functions (Qwen + Nano Banana)
// ============================================================================

/**
 * Generate a single view using Qwen Multiple Angles
 */
async function generateViewQwen(
	imageUrl: string,
	azimuth: number,
	elevation: number,
	onProgress?: ProgressCallback
): Promise<string> {
	ensureFalConfig();
	const result = await fal.subscribe('fal-ai/qwen-image-edit-2511-multiple-angles', {
		input: {
			image_urls: [imageUrl],
			horizontal_angle: azimuth,
			vertical_angle: elevation,
			zoom: 5,
			lora_scale: 1,
			guidance_scale: 4.5,
			num_inference_steps: 28,
			output_format: 'png',
		},
		logs: true,
		onQueueUpdate: (update: QueueUpdate) => {
			if (onProgress) {
				const logs = update.logs?.map((l: { message: string }) => l.message) ?? [];
				onProgress(update.status as QueueStatus, logs);
			}
		},
	});

	const data = result.data as MultiViewOutput;
	return data.images[0].url;
}

/**
 * Generate a single view using Nano Banana Pro Edit
 */
async function generateViewNanoBanana(
	imageUrl: string,
	viewId: GeneratedViewId,
	onProgress?: ProgressCallback
): Promise<string> {
	ensureFalConfig();
	const viewPrompts: Record<GeneratedViewId, string> = {
		back: 'same subject from behind, back view, consistent lighting and style',
		left: 'same subject from the left side, left profile view, consistent lighting and style',
		right: 'same subject from the right side, right profile view, consistent lighting and style',
	};

	const result = await fal.subscribe('fal-ai/nano-banana-pro/edit', {
		input: {
			prompt: viewPrompts[viewId],
			image_urls: [imageUrl],
		},
		logs: true,
		onQueueUpdate: (update: QueueUpdate) => {
			if (onProgress) {
				const logs = update.logs?.map((l: { message: string }) => l.message) ?? [];
				onProgress(update.status as QueueStatus, logs);
			}
		},
	});

	const data = result.data as { images: Array<{ url: string }> };
	return data.images[0].url;
}

/**
 * Generate 3 views (back, left, right) from a single image using Qwen or Nano Banana
 * Front view is the original image
 */
export async function generateMultiViewsV3(
	imageUrl: string,
	options: {
		model?: MultiViewModel;
		onProgress?: ProgressCallback;
	} = {}
): Promise<MultiViewUrls> {
	const model = options.model ?? 'qwen';
	const viewIds: GeneratedViewId[] = ['back', 'left', 'right'];

	const generateView = async (viewId: GeneratedViewId): Promise<string> => {
		if (model === 'qwen') {
			const angle = VIEW_ANGLES_V3[viewId];
			return generateViewQwen(imageUrl, angle.azimuth, angle.elevation, options.onProgress);
		}
		return generateViewNanoBanana(imageUrl, viewId, options.onProgress);
	};

	const [back, left, right] = await Promise.all(viewIds.map(generateView));

	return { front: imageUrl, back, left, right };
}

/**
 * Regenerate a single view with specified model
 */
export async function regenerateView(
	sourceImageUrl: string,
	viewId: GeneratedViewId,
	model: MultiViewModel,
	onProgress?: ProgressCallback
): Promise<string> {
	if (model === 'qwen') {
		const angle = VIEW_ANGLES_V3[viewId];
		return generateViewQwen(sourceImageUrl, angle.azimuth, angle.elevation, onProgress);
	}
	return generateViewNanoBanana(sourceImageUrl, viewId, onProgress);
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

/**
 * Segment 3D model into parts using Hunyuan-Part
 * Returns 3 segmentation options with IoU quality scores
 * @param modelUrl - URL of the 3D model (GLB/OBJ/FBX)
 * @returns Segmentation result with 3 alternatives and best index
 */
export async function segmentModel(
	modelUrl: string,
	options: {
		onProgress?: ProgressCallback;
	} = {}
): Promise<SegmentationResult> {
	ensureFalConfig();
	const result = await fal.subscribe('fal-ai/hunyuan-part', {
		input: {
			model_file_url: modelUrl,
			point_num: 100000,
			use_normal: true,
		} satisfies HunyuanPartInput,
		logs: true,
		onQueueUpdate: (update: QueueUpdate) => {
			if (options.onProgress) {
				const logs = update.logs?.map((l: { message: string }) => l.message) ?? [];
				options.onProgress(update.status as QueueStatus, logs);
			}
		},
	});

	const data = result.data as HunyuanPartOutput;

	// Transform to simplified SegmentedPart array
	const parts: SegmentedPart[] = [
		{ url: data.mask_1_mesh.url, iouScore: data.iou_scores[0] ?? 0, index: 1 },
		{ url: data.mask_2_mesh.url, iouScore: data.iou_scores[1] ?? 0, index: 2 },
		{ url: data.mask_3_mesh.url, iouScore: data.iou_scores[2] ?? 0, index: 3 },
	];

	return {
		parts,
		bestIndex: data.best_mask_index,
		seed: data.seed,
	};
}
