<script lang="ts">
	import { cn } from '$lib/utils.js';
	import { Button } from '$lib/components/ui/button';

	interface Props {
		onImageSelected: (imageData: string) => void;
		onError?: (message: string) => void;
		disabled?: boolean;
		class?: string;
	}

	let { onImageSelected, onError, disabled = false, class: className }: Props = $props();

	let isDragging = $state(false);
	let fileInput: HTMLInputElement;

	const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
	const MAX_SIZE_MB = 10;

	function validateFile(file: File): string | null {
		if (!ACCEPTED_TYPES.includes(file.type)) {
			return 'Please upload a JPG, PNG, or WebP image';
		}
		if (file.size > MAX_SIZE_MB * 1024 * 1024) {
			return `Image must be under ${MAX_SIZE_MB}MB`;
		}
		return null;
	}

	async function processFile(file: File) {
		const validationError = validateFile(file);
		if (validationError) {
			onError?.(validationError);
			return;
		}

		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === 'string') {
				onImageSelected(reader.result);
			}
		};
		reader.readAsDataURL(file);
	}

	function handleDrop(event: DragEvent) {
		event.preventDefault();
		isDragging = false;
		if (disabled) return;

		const file = event.dataTransfer?.files[0];
		if (file) processFile(file);
	}

	function handleDragOver(event: DragEvent) {
		event.preventDefault();
		if (!disabled) isDragging = true;
	}

	function handleDragLeave() {
		isDragging = false;
	}

	function handleFileSelect(event: Event) {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];
		if (file) processFile(file);
	}

	function openFilePicker() {
		fileInput?.click();
	}
</script>

<div
	data-slot="dropzone"
	data-dragging={isDragging}
	ondrop={handleDrop}
	ondragover={handleDragOver}
	ondragleave={handleDragLeave}
	role="button"
	tabindex="0"
	aria-label="Upload image"
	class={cn('cursor-pointer', disabled && 'pointer-events-none opacity-50', className)}
>
	<input
		bind:this={fileInput}
		type="file"
		accept={ACCEPTED_TYPES.join(',')}
		onchange={handleFileSelect}
		class="hidden"
		{disabled}
	/>

	<div class="flex flex-col items-center gap-4">
		<div data-slot="dropzone-icon">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="48"
				height="48"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
				<polyline points="17 8 12 3 7 8" />
				<line x1="12" x2="12" y1="3" y2="15" />
			</svg>
		</div>

		<div class="text-center">
			<p class="text-foreground font-medium">
				{isDragging ? 'Drop image here' : 'Drag & drop an image'}
			</p>
			<p class="text-muted-foreground text-sm">JPG, PNG, or WebP (max {MAX_SIZE_MB}MB)</p>
		</div>

		<Button variant="outline" onclick={openFilePicker} {disabled}>Choose File</Button>
	</div>
</div>
