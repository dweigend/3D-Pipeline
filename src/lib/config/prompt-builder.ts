/**
 * Prompt Builder Configuration
 * Morphological box for GPT-Image 1.5 prompts
 */

// Input mode types
export type InputMode = 'fromImage' | 'fromPrompt' | 'promptPlusRef';

export interface InputModeConfig {
	id: InputMode;
	label: string;
	icon: string;
	description: string;
}

export const INPUT_MODES: InputModeConfig[] = [
	{
		id: 'fromImage',
		label: 'Von Bild',
		icon: '📷',
		description: 'Stil auf bestehendes Bild anwenden',
	},
	{
		id: 'fromPrompt',
		label: 'Von Prompt',
		icon: '📝',
		description: 'Neues Bild aus Text generieren',
	},
	{
		id: 'promptPlusRef',
		label: 'Prompt + Referenz',
		icon: '🔗',
		description: 'Text mit Stil-Referenzbild kombinieren',
	},
];

// Prompt category types
export interface PromptOption {
	id: string;
	label: string;
	promptFragment: string;
}

export interface PromptCategory {
	id: string;
	label: string;
	icon: string;
	options: PromptOption[];
	required: boolean;
}

// Morphological box categories
export const PROMPT_CATEGORIES: PromptCategory[] = [
	{
		id: 'style',
		label: 'Style',
		icon: '🎨',
		required: true,
		options: [
			{
				id: 'lowPoly',
				label: 'Low Poly',
				promptFragment:
					'low poly 3D style, geometric faceted surfaces, flat shading, clean angular forms',
			},
			{
				id: 'pixar',
				label: 'Pixar',
				promptFragment:
					'Pixar-style 3D render, smooth rounded forms, soft three-point lighting, cartoon aesthetic',
			},
			{
				id: 'artistic',
				label: 'Artistic 3D',
				promptFragment: 'stylized 3D render, artistic aesthetic, soft volumetric lighting',
			},
			{
				id: 'pictoplasma',
				label: 'Pictoplasma',
				promptFragment:
					'pictoplasma character design style, bold simple shapes, minimal details, cute rounded aesthetic',
			},
		],
	},
	{
		id: 'lighting',
		label: 'Lighting',
		icon: '💡',
		required: false,
		options: [
			{ id: 'studio', label: 'Studio', promptFragment: 'studio lighting, soft shadows' },
			{ id: 'soft', label: 'Soft', promptFragment: 'soft diffused lighting' },
			{
				id: 'dramatic',
				label: 'Dramatic',
				promptFragment: 'dramatic side lighting, strong shadows',
			},
			{ id: 'flat', label: 'Flat', promptFragment: 'flat even lighting, no shadows' },
		],
	},
	{
		id: 'detail',
		label: 'Detail',
		icon: '✨',
		required: false,
		options: [
			{ id: 'minimal', label: 'Minimal', promptFragment: 'minimal details, clean simple forms' },
			{ id: 'medium', label: 'Medium', promptFragment: 'moderate detail level' },
			{ id: 'high', label: 'High', promptFragment: 'highly detailed, intricate surfaces' },
		],
	},
	{
		id: 'colors',
		label: 'Colors',
		icon: '🎨',
		required: false,
		options: [
			{ id: 'vibrant', label: 'Vibrant', promptFragment: 'vibrant saturated colors' },
			{ id: 'muted', label: 'Muted', promptFragment: 'muted earthy tones' },
			{ id: 'mono', label: 'Mono', promptFragment: 'monochromatic color scheme' },
			{ id: 'pastel', label: 'Pastel', promptFragment: 'soft pastel colors' },
		],
	},
];

// Fixed suffix for 3D pipeline (always appended)
export const PIPELINE_SUFFIX = ', isolated on pure white background';

// Default selections for morphological box
export const DEFAULT_SELECTIONS: Record<string, string> = {
	style: 'lowPoly',
};

// Selection type
export type PromptSelections = Record<string, string>;
