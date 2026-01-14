<script lang="ts">
import { Button } from '$lib/components/ui/button';
import * as Tabs from '$lib/components/ui/tabs';
import { Textarea } from '$lib/components/ui/textarea';
import {
	DEFAULT_SELECTIONS,
	INPUT_MODES,
	type InputMode,
	PROMPT_CATEGORIES,
	type PromptSelections,
} from '$lib/config/prompt-builder';
import { buildPrompt, validateSelections } from '$lib/utils/build-prompt';
import { cn } from '$lib/utils.js';

interface Props {
	onGenerate: (data: { prompt: string; imageUrls?: string[] }) => Promise<void>;
	disabled?: boolean;
	class?: string;
}

const { onGenerate, disabled = false, class: className }: Props = $props();

// State
// biome-ignore lint/style/useConst: $state requires let for reassignment
let mode: InputMode = $state('fromPrompt');
// biome-ignore lint/style/useConst: $state requires let for reassignment
let subject = $state('');
// biome-ignore lint/style/useConst: $state requires let for reassignment
let selections: PromptSelections = $state({ ...DEFAULT_SELECTIONS });
let referenceImages: string[] = $state([]);
let isGenerating = $state(false);
let isDragging = $state(false);
let fileInput: HTMLInputElement;

// Derived
const builtPrompt = $derived(buildPrompt(subject, selections));
const validation = $derived(validateSelections(selections));
const needsSubject = $derived(mode === 'fromPrompt' || mode === 'promptPlusRef');
const needsImages = $derived(mode === 'fromImage');
const canGenerate = $derived(() => {
	if (isGenerating || disabled) return false;
	if (!validation.valid) return false;
	if (needsSubject && !subject.trim()) return false;
	if (needsImages && referenceImages.length === 0) return false;
	return true;
});

// Image handling
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 10;
const MAX_IMAGES = 4;

function validateFile(file: File): string | null {
	if (!ACCEPTED_TYPES.includes(file.type)) return 'Please upload JPG, PNG, or WebP';
	if (file.size > MAX_SIZE_MB * 1024 * 1024) return `Max ${MAX_SIZE_MB}MB`;
	return null;
}

async function processFile(file: File) {
	if (referenceImages.length >= MAX_IMAGES) return;
	const error = validateFile(file);
	if (error) return;

	const reader = new FileReader();
	reader.onload = () => {
		if (typeof reader.result === 'string') {
			referenceImages = [...referenceImages, reader.result];
		}
	};
	reader.readAsDataURL(file);
}

function handleDrop(event: DragEvent) {
	event.preventDefault();
	isDragging = false;
	if (disabled) return;
	const files = event.dataTransfer?.files;
	if (files) {
		for (const file of Array.from(files).slice(0, MAX_IMAGES - referenceImages.length)) {
			processFile(file);
		}
	}
}

function handleFileSelect(event: Event) {
	const input = event.target as HTMLInputElement;
	const files = input.files;
	if (files) {
		for (const file of Array.from(files).slice(0, MAX_IMAGES - referenceImages.length)) {
			processFile(file);
		}
	}
	input.value = '';
}

function removeImage(index: number) {
	referenceImages = referenceImages.filter((_, i) => i !== index);
}

// Selection handling
function toggleSelection(categoryId: string, optionId: string) {
	if (selections[categoryId] === optionId) {
		// Deselect if clicking same option (only for non-required)
		const category = PROMPT_CATEGORIES.find((c) => c.id === categoryId);
		if (!category?.required) {
			const { [categoryId]: _, ...rest } = selections;
			selections = rest;
		}
	} else {
		selections = { ...selections, [categoryId]: optionId };
	}
}

// Generate handling
async function handleGenerate() {
	if (!canGenerate()) return;

	isGenerating = true;
	try {
		const imageUrls = referenceImages.length > 0 ? referenceImages : undefined;
		await onGenerate({ prompt: builtPrompt, imageUrls });
	} finally {
		isGenerating = false;
	}
}
</script>

<div class={cn('space-y-6', className)}>
	<!-- Mode Selector (Tabs) -->
	<Tabs.Root value={mode} onValueChange={(v) => (mode = v as InputMode)}>
		<Tabs.List class="grid w-full grid-cols-3">
			{#each INPUT_MODES as modeOption}
				<Tabs.Trigger value={modeOption.id} disabled={disabled || isGenerating}>
					{modeOption.icon} {modeOption.label}
				</Tabs.Trigger>
			{/each}
		</Tabs.List>
	</Tabs.Root>

	<!-- Reference Images (for fromImage and promptPlusRef modes) -->
	{#if mode === 'fromImage' || mode === 'promptPlusRef'}
		<div data-slot="reference-images">
			<p class="text-foreground mb-2 text-sm font-medium">
				Reference Images {mode === 'fromImage' ? '(required)' : '(optional)'}
			</p>
			<div
				data-slot="image-dropzone"
				data-dragging={isDragging}
				ondrop={handleDrop}
				ondragover={(e) => {
					e.preventDefault();
					isDragging = true;
				}}
				ondragleave={() => (isDragging = false)}
				role="button"
				tabindex="0"
			>
				<input
					bind:this={fileInput}
					type="file"
					accept={ACCEPTED_TYPES.join(',')}
					onchange={handleFileSelect}
					multiple
					class="hidden"
					disabled={disabled || isGenerating}
				/>

				<div class="flex flex-wrap items-center gap-3">
					{#each referenceImages as img, i}
						<div data-slot="image-thumb">
							<img src={img} alt="Reference {i + 1}" />
							<button
								type="button"
								data-slot="remove-btn"
								onclick={() => removeImage(i)}
								disabled={disabled || isGenerating}
							>
								✕
							</button>
						</div>
					{/each}

					{#if referenceImages.length < MAX_IMAGES}
						<button
							type="button"
							data-slot="add-image-btn"
							onclick={() => fileInput?.click()}
							disabled={disabled || isGenerating}
						>
							<span class="text-2xl">+</span>
							<span class="text-xs">Add</span>
						</button>
					{/if}
				</div>

				{#if referenceImages.length === 0}
					<p class="text-muted-foreground mt-2 text-center text-sm">
						Drag & drop or click + to add images (max {MAX_IMAGES})
					</p>
				{/if}
			</div>
		</div>
	{/if}

	<!-- Subject Input (for fromPrompt and promptPlusRef modes) -->
	{#if needsSubject}
		<div class="space-y-2">
			<label for="subject" class="text-foreground text-sm font-medium">
				Describe your object {mode === 'fromPrompt' ? '' : '(with reference style)'}
			</label>
			<Textarea
				id="subject"
				bind:value={subject}
				placeholder="A wooden treasure chest with iron bindings..."
				rows={2}
				disabled={disabled || isGenerating}
			/>
		</div>
	{/if}

	<!-- Morphological Box (Table Grid) -->
	<div data-slot="morph-box">
		{#each PROMPT_CATEGORIES as category}
			{@const maxCols = 4}
			{@const emptyCells = maxCols - category.options.length}
			<div data-slot="morph-row">
				<div data-slot="morph-label">
					<span>{category.icon}</span>
					<span>{category.label}</span>
					{#if category.required}
						<span class="text-destructive">*</span>
					{/if}
				</div>
				<div data-slot="morph-options">
					{#each category.options as option}
						<button
							type="button"
							data-slot="morph-option"
							data-selected={selections[category.id] === option.id}
							onclick={() => toggleSelection(category.id, option.id)}
							disabled={disabled || isGenerating}
						>
							{option.label}
						</button>
					{/each}
					{#each Array(emptyCells) as _}
						<div data-slot="morph-empty"></div>
					{/each}
				</div>
			</div>
		{/each}
	</div>

	<!-- Preview -->
	<div data-slot="prompt-preview">
		<p class="text-muted-foreground mb-1 text-xs font-medium uppercase">Preview</p>
		<p class="text-foreground/80 text-sm italic">"{builtPrompt}"</p>
	</div>

	<!-- Generate Button -->
	<Button
		type="button"
		data-variant="pipeline"
		class="w-full"
		disabled={!canGenerate()}
		onclick={handleGenerate}
	>
		{isGenerating ? 'Generating...' : '✨ Generate Image'}
	</Button>

	<!-- Validation Warning -->
	{#if !validation.valid}
		<p class="text-destructive text-xs">
			Please select: {validation.missing.join(', ')}
		</p>
	{/if}
</div>
