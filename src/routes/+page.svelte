<script lang="ts">
	import ModelViewer from '$lib/components/ModelViewer.svelte';
	import ImageUpload from '$lib/components/ImageUpload.svelte';
	import ImagePreview from '$lib/components/ImagePreview.svelte';
	import PromptInput from '$lib/components/PromptInput.svelte';
	import { pipeline } from '$lib/stores/pipeline.svelte';
	import * as Card from '$lib/components/ui/card';
	import * as Progress from '$lib/components/ui/progress';
	import * as Tabs from '$lib/components/ui/tabs';

	let activeTab = $state('upload');

	type GenerateRequest = { type: 'upload'; imageData: string } | { type: 'text'; prompt: string };

	async function callGenerateApi(request: GenerateRequest): Promise<string> {
		const response = await fetch('/api/generate', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(request)
		});

		if (!response.ok) {
			const errorData = await response.json();
			throw new Error(errorData.message || 'Request failed');
		}

		const data = await response.json();
		return data.imageUrl;
	}

	async function handleImageSelected(imageData: string) {
		pipeline.setStep('uploading');
		pipeline.setProgress(10, 'Processing image...');

		try {
			const imageUrl = await callGenerateApi({ type: 'upload', imageData });
			pipeline.setSourceImage(imageUrl);
			pipeline.setStep('idle');
			pipeline.setProgress(100, 'Image ready');
		} catch (err) {
			pipeline.setError(err instanceof Error ? err.message : 'Upload failed');
		}
	}

	async function handlePromptGenerate(prompt: string) {
		pipeline.setStep('generating-image');
		pipeline.setProgress(10, 'Generating image from prompt...');

		try {
			const imageUrl = await callGenerateApi({ type: 'text', prompt });
			pipeline.setSourceImage(imageUrl);
			pipeline.setStep('idle');
			pipeline.setProgress(100, 'Image generated');
		} catch (err) {
			pipeline.setError(err instanceof Error ? err.message : 'Generation failed');
		}
	}

	async function handleContinueTo3D() {
		if (!pipeline.sourceImageUrl) return;

		pipeline.setStep('generating-3d');
		pipeline.setProgress(10, 'Initiating 3D generation...');

		try {
			const response = await fetch('/api/generate-3d', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					imageUrl: pipeline.sourceImageUrl,
					lowPoly: false
				})
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(errorData.message || '3D generation failed');
			}

			const data = await response.json();
			pipeline.setModel(data.modelUrl);
			pipeline.addLog('3D model generated successfully');
		} catch (err) {
			pipeline.setError(err instanceof Error ? err.message : '3D generation failed');
		}
	}

	function handleClear() {
		pipeline.reset();
	}

	const hasSourceImage = $derived(!!pipeline.sourceImageUrl);
	const isProcessing = $derived(pipeline.isProcessing);
</script>

<svelte:head>
	<title>3D Pipeline</title>
</svelte:head>

<main class="container mx-auto p-4">
	<header class="mb-8">
		<h1 class="text-3xl font-bold">3D Pipeline</h1>
		<p class="text-muted-foreground">Generate 3D models from images using AI</p>
	</header>

	<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
		<!-- Control Panel -->
		<Card.Root class="p-6">
			<Card.Header>
				<Card.Title>Pipeline Controls</Card.Title>
				<Card.Description>Upload an image or generate one from text</Card.Description>
			</Card.Header>
			<Card.Content class="space-y-4">
				{#if isProcessing}
					<!-- Processing State -->
					<div class="space-y-2">
						<p class="text-muted-foreground text-sm">
							{pipeline.step.replace(/-/g, ' ').toUpperCase()}
						</p>
						<Progress.Root value={pipeline.progress} class="w-full" />
						{#if pipeline.step === 'generating-3d'}
							<p class="text-muted-foreground text-xs">This typically takes 30-60 seconds</p>
						{/if}
					</div>
				{:else if hasSourceImage}
					<!-- Image Preview State -->
					<ImagePreview
						imageUrl={pipeline.sourceImageUrl!}
						onContinue={handleContinueTo3D}
						onClear={handleClear}
						{isProcessing}
					/>
				{:else}
					<!-- Input State -->
					<Tabs.Root bind:value={activeTab}>
						<Tabs.List class="grid w-full grid-cols-2">
							<Tabs.Trigger value="upload">Upload Image</Tabs.Trigger>
							<Tabs.Trigger value="generate">Generate from Text</Tabs.Trigger>
						</Tabs.List>
						<Tabs.Content value="upload" class="mt-4">
							<ImageUpload
								onImageSelected={handleImageSelected}
								onError={(msg) => pipeline.setError(msg)}
							/>
						</Tabs.Content>
						<Tabs.Content value="generate" class="mt-4">
							<PromptInput onGenerate={handlePromptGenerate} />
						</Tabs.Content>
					</Tabs.Root>
				{/if}

				{#if pipeline.error}
					<p class="text-destructive text-sm">{pipeline.error}</p>
				{/if}

				{#if pipeline.logs.length > 0}
					<div class="bg-muted mt-4 max-h-32 overflow-y-auto rounded-md p-3">
						{#each pipeline.logs as log, i (i)}
							<p class="text-muted-foreground font-mono text-xs">{log}</p>
						{/each}
					</div>
				{/if}
			</Card.Content>
		</Card.Root>

		<!-- 3D Viewer -->
		<Card.Root class="p-6">
			<Card.Header>
				<Card.Title>3D Preview</Card.Title>
				<Card.Description>
					{#if pipeline.modelUrl}
						Model loaded
					{:else if pipeline.sourceImageUrl}
						Source image ready - click "Generate 3D" to proceed
					{:else}
						Waiting for image...
					{/if}
				</Card.Description>
			</Card.Header>
			<Card.Content>
				<ModelViewer modelUrl={pipeline.modelUrl ?? undefined} />
			</Card.Content>
		</Card.Root>
	</div>

	<!-- VR Link -->
	<div class="mt-6 text-center">
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a href="/vr" class="text-accent hover:underline"> Open VR Viewer </a>
	</div>
</main>
