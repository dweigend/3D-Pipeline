<script lang="ts">
import ActivityLog from '$lib/components/ActivityLog.svelte';
import ImagePreview from '$lib/components/ImagePreview.svelte';
import ImageUpload from '$lib/components/ImageUpload.svelte';
import ModelViewer from '$lib/components/ModelViewer.svelte';
import MultiViewPreview from '$lib/components/MultiViewPreview.svelte';
import PromptInput from '$lib/components/PromptInput.svelte';
import SegmentViewer from '$lib/components/SegmentViewer.svelte';
import { Button } from '$lib/components/ui/button';
import * as Card from '$lib/components/ui/card';
import * as Progress from '$lib/components/ui/progress';
import * as Slider from '$lib/components/ui/slider';
import * as Tabs from '$lib/components/ui/tabs';
import WorkflowProgress from '$lib/components/WorkflowProgress.svelte';
import { type MultiViewModel, pipeline, type ViewId } from '$lib/stores/pipeline.svelte';

// biome-ignore lint/style/useConst: $state requires let for reassignment
let activeTab = $state('upload');
// biome-ignore lint/style/useConst: $state requires let for reassignment
let showOptimizeOptions = $state(false);
// biome-ignore lint/style/useConst: $state requires let for reassignment
let polycountValue = $state<number[]>([30000]);
// biome-ignore lint/style/useConst: $state requires let for reassignment
let regeneratingViewId = $state<ViewId | null>(null);

type GenerateRequest = { type: 'upload'; imageData: string } | { type: 'text'; prompt: string };

async function callGenerateApi(request: GenerateRequest): Promise<string> {
	const response = await fetch('/api/generate', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(request),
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

async function handleGenerateViews() {
	if (!pipeline.sourceImageUrl) return;

	pipeline.setStep('generating-views');
	pipeline.setProgress(10, 'Generating views with Qwen...');

	try {
		const response = await fetch('/api/multi-view', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				imageUrl: pipeline.sourceImageUrl,
				model: pipeline.selectedModel,
			}),
		});

		if (!response.ok) {
			const errorData = await response.json();
			throw new Error(errorData.message || 'Multi-view generation failed');
		}

		const data = await response.json();
		pipeline.setMultiViews(data.views);
		pipeline.setStep('idle');
		pipeline.setProgress(100, 'Views generated');
	} catch (err) {
		pipeline.setError(err instanceof Error ? err.message : 'Multi-view generation failed');
	}
}

async function handleRegenerateView(viewId: ViewId, model: MultiViewModel) {
	if (!pipeline.sourceImageUrl || viewId === 'front') return;

	regeneratingViewId = viewId;
	pipeline.setStep('regenerating-view');
	pipeline.addLog(`Regenerating ${viewId} view with ${model}...`);

	try {
		const response = await fetch('/api/regenerate-view', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				sourceImageUrl: pipeline.sourceImageUrl,
				viewId,
				model,
			}),
		});

		if (!response.ok) {
			const errorData = await response.json();
			throw new Error(errorData.message || 'Regeneration failed');
		}

		const data = await response.json();
		pipeline.updateView(viewId, data.viewUrl);
		pipeline.addLog(`${viewId} view regenerated with ${model}`);
		pipeline.setStep('idle');
	} catch (err) {
		pipeline.setError(err instanceof Error ? err.message : 'Regeneration failed');
	} finally {
		regeneratingViewId = null;
	}
}

async function handleContinueTo3D() {
	if (!pipeline.sourceImageUrl) return;

	pipeline.setStep('generating-3d');
	pipeline.setProgress(10, 'Initiating 3D generation with multi-view...');

	try {
		const response = await fetch('/api/generate-3d', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				imageUrl: pipeline.sourceImageUrl,
				lowPoly: false,
				multiViewUrls: pipeline.multiViewUrls,
			}),
		});

		if (!response.ok) {
			const errorData = await response.json();
			throw new Error(errorData.message || '3D generation failed');
		}

		const data = await response.json();
		pipeline.setModel(data.modelUrl);
		pipeline.addLog('3D model generated with multi-view input');
	} catch (err) {
		pipeline.setError(err instanceof Error ? err.message : '3D generation failed');
	}
}

function handleClear() {
	pipeline.reset();
	showOptimizeOptions = false;
	polycountValue = [30000];
}

async function handleOptimizeMesh() {
	if (!pipeline.modelUrl) return;

	pipeline.setStep('optimizing');
	pipeline.setProgress(10, 'Initiating mesh optimization...');

	try {
		const response = await fetch('/api/remesh', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				modelUrl: pipeline.modelUrl,
				polycount: polycountValue[0],
				topology: pipeline.optimizationOptions.topology,
			}),
		});

		if (!response.ok) {
			const errorData = await response.json();
			throw new Error(errorData.message || 'Optimization failed');
		}

		const data = await response.json();
		pipeline.setOptimizedModel(data.modelUrl);
		pipeline.addLog(`Mesh optimized to ${polycountValue[0].toLocaleString()} polygons`);
		showOptimizeOptions = false;
	} catch (err) {
		pipeline.setError(err instanceof Error ? err.message : 'Optimization failed');
	}
}

async function handleSegmentModel() {
	const modelToSegment = pipeline.optimizedModelUrl ?? pipeline.modelUrl;
	if (!modelToSegment) return;

	pipeline.setStep('segmenting');
	pipeline.setProgress(10, 'Segmenting 3D model into parts...');

	try {
		const response = await fetch('/api/segment', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ modelUrl: modelToSegment }),
		});

		if (!response.ok) {
			const errorData = await response.json();
			throw new Error(errorData.message || 'Segmentation failed');
		}

		const data = await response.json();
		pipeline.setSegmentedParts(data.parts, data.bestIndex);
		pipeline.addLog(`Model segmented into ${data.parts.length} parts`);
	} catch (err) {
		pipeline.setError(err instanceof Error ? err.message : 'Segmentation failed');
	}
}

const hasSourceImage = $derived(!!pipeline.sourceImageUrl);
const hasMultiViews = $derived(pipeline.hasMultiViews);
const isProcessing = $derived(pipeline.isProcessing);
const hasModel = $derived(!!pipeline.modelUrl);
const hasOptimizedModel = $derived(!!pipeline.optimizedModelUrl);
const hasSegmentedParts = $derived(pipeline.hasSegmentedParts);
const canOptimize = $derived(
	hasModel && pipeline.step === 'complete' && !hasOptimizedModel && !hasSegmentedParts
);
const canSegment = $derived(
	(hasModel || hasOptimizedModel) && pipeline.step === 'complete' && !hasSegmentedParts
);
</script>

<svelte:head>
	<title>3D Pipeline</title>
</svelte:head>

<main class="container mx-auto p-4">
	<header class="mb-4">
		<h1 class="text-3xl font-bold">3D Pipeline</h1>
		<p class="text-muted-foreground">Generate 3D models from images using AI</p>
	</header>

	<WorkflowProgress />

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
						{#if pipeline.step === 'generating-views'}
							<p class="text-muted-foreground text-xs">Generating 4 views takes 20-40 seconds</p>
						{:else if pipeline.step === 'generating-3d'}
							<p class="text-muted-foreground text-xs">This typically takes 30-60 seconds</p>
						{:else if pipeline.step === 'optimizing'}
							<p class="text-muted-foreground text-xs">Mesh optimization takes 3-5 minutes</p>
						{:else if pipeline.step === 'segmenting'}
							<p class="text-muted-foreground text-xs">Model segmentation takes 30-60 seconds</p>
						{/if}
					</div>
				{:else if canOptimize}
					<!-- Optimization Available State -->
					<div class="space-y-4">
						<div class="bg-muted/30 rounded-md p-4">
							<p class="mb-2 font-medium">3D Model Generated</p>
							<p class="text-muted-foreground text-sm">
								You can now optimize the mesh for better performance.
							</p>
						</div>

						{#if !showOptimizeOptions}
							<div class="flex flex-wrap gap-2">
								<Button onclick={() => (showOptimizeOptions = true)}>Optimize Mesh</Button>
								<Button variant="secondary" onclick={handleSegmentModel}>Segment Parts</Button>
								<Button variant="outline" onclick={handleClear}>Start Over</Button>
							</div>
						{:else}
							<div class="space-y-4 rounded-md border p-4">
								<div class="space-y-2">
									<p class="text-sm font-medium">
										Target Polygons: {polycountValue[0].toLocaleString()}
									</p>
									<Slider.Root
										type="multiple"
										bind:value={polycountValue}
										min={100}
										max={100000}
										step={1000}
									/>
									<p class="text-muted-foreground text-xs">Range: 100 - 100,000 polygons</p>
								</div>

								<div class="flex gap-2">
									<Button onclick={handleOptimizeMesh}>Start Optimization</Button>
									<Button variant="outline" onclick={() => (showOptimizeOptions = false)}>
										Cancel
									</Button>
								</div>
							</div>
						{/if}
					</div>
				{:else if hasSegmentedParts}
					<!-- Segmentation Complete State -->
					<div class="space-y-4">
						<SegmentViewer
							parts={pipeline.segmentedParts!}
							bestIndex={pipeline.selectedPartIndex ?? 1}
							selectedIndex={pipeline.selectedPartIndex}
							onSelect={(index) => pipeline.selectPart(index)}
						/>
						<Button variant="outline" onclick={handleClear}>Start Over</Button>
					</div>
				{:else if hasOptimizedModel}
					<!-- Optimization Complete - Can Segment -->
					<div class="space-y-4">
						<div class="bg-muted/30 rounded-md p-4">
							<p class="mb-2 font-medium">Mesh Optimization Complete</p>
							<p class="text-muted-foreground text-sm">
								Optimized to {polycountValue[0].toLocaleString()} polygons.
							</p>
						</div>
						<div class="flex gap-2">
							<Button onclick={handleSegmentModel}>Segment Parts</Button>
							<Button variant="outline" onclick={handleClear}>Start Over</Button>
						</div>
					</div>
				{:else if hasMultiViews && !hasModel}
					<!-- Multi-View Preview State -->
					<MultiViewPreview
						views={pipeline.multiViewUrls!}
						onGenerate3D={handleContinueTo3D}
						onClear={handleClear}
						onRegenerateView={handleRegenerateView}
						{isProcessing}
						{regeneratingViewId}
					/>
				{:else if hasSourceImage && !hasMultiViews}
					<!-- Image Preview State -->
					<ImagePreview
						imageUrl={pipeline.sourceImageUrl!}
						onContinue={handleGenerateViews}
						onClear={handleClear}
						{isProcessing}
					/>
				{:else}
					<!-- Input State -->
					<Tabs.Root value={activeTab} onValueChange={(v) => (activeTab = v)}>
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

				<ActivityLog />
			</Card.Content>
		</Card.Root>

		<!-- Preview Panel -->
		{#if hasSegmentedParts}
			<!-- Segmented Part Viewer -->
			{@const selectedPart = pipeline.segmentedParts?.find((p) => p.index === pipeline.selectedPartIndex)}
			<Card.Root class="p-6">
				<Card.Header>
					<Card.Title>Segmented Part {pipeline.selectedPartIndex}</Card.Title>
					<Card.Description>
						{#if selectedPart}
							IoU Score: {(selectedPart.iouScore * 100).toFixed(1)}%
						{/if}
					</Card.Description>
				</Card.Header>
				<Card.Content>
					<ModelViewer modelUrl={selectedPart?.url} />
				</Card.Content>
			</Card.Root>
		{:else if hasOptimizedModel}
			<!-- Comparison View -->
			<div class="space-y-4">
				<Card.Root class="p-4">
					<Card.Header class="pb-2">
						<Card.Title class="text-lg">Original Model</Card.Title>
					</Card.Header>
					<Card.Content>
						<ModelViewer modelUrl={pipeline.modelUrl ?? undefined} />
					</Card.Content>
				</Card.Root>
				<Card.Root class="p-4">
					<Card.Header class="pb-2">
						<Card.Title class="text-lg">Optimized Model</Card.Title>
					</Card.Header>
					<Card.Content>
						<ModelViewer modelUrl={pipeline.optimizedModelUrl ?? undefined} />
					</Card.Content>
				</Card.Root>
			</div>
		{:else if hasModel}
			<!-- 3D Model Viewer -->
			<Card.Root class="p-6">
				<Card.Header>
					<Card.Title>3D Model</Card.Title>
					<Card.Description>Model generated from multi-view images</Card.Description>
				</Card.Header>
				<Card.Content>
					<ModelViewer modelUrl={pipeline.modelUrl ?? undefined} />
				</Card.Content>
			</Card.Root>
		{:else if hasMultiViews}
			<!-- Multi-View Grid Preview -->
			<Card.Root class="p-6">
				<Card.Header>
					<Card.Title>Generated Views</Card.Title>
					<Card.Description>4 views ready for 3D generation</Card.Description>
				</Card.Header>
				<Card.Content>
					<div class="grid grid-cols-2 gap-2">
						{#each ['front', 'right', 'back', 'left'] as view}
							<div class="relative aspect-square overflow-hidden rounded-md">
								<img
									src={pipeline.multiViewUrls?.[view as keyof typeof pipeline.multiViewUrls]}
									alt="{view} view"
									class="h-full w-full object-cover"
								/>
								<span class="absolute bottom-1 left-1 rounded bg-black/60 px-2 py-0.5 text-xs capitalize text-white">
									{view}
								</span>
							</div>
						{/each}
					</div>
				</Card.Content>
			</Card.Root>
		{:else if hasSourceImage}
			<!-- Source Image Preview -->
			<Card.Root class="p-6">
				<Card.Header>
					<Card.Title>Source Image</Card.Title>
					<Card.Description>Click "Generate Views" to create multi-view images</Card.Description>
				</Card.Header>
				<Card.Content>
					<div class="aspect-square overflow-hidden rounded-md">
						<img
							src={pipeline.sourceImageUrl}
							alt="Source"
							class="h-full w-full object-cover"
						/>
					</div>
				</Card.Content>
			</Card.Root>
		{:else}
			<!-- Empty State -->
			<Card.Root class="p-6">
				<Card.Header>
					<Card.Title>Preview</Card.Title>
					<Card.Description>Upload or generate an image to start</Card.Description>
				</Card.Header>
				<Card.Content>
					<ModelViewer />
				</Card.Content>
			</Card.Root>
		{/if}
	</div>

	<!-- VR Link -->
	<div class="mt-6 text-center">
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a href="/vr" class="text-accent hover:underline"> Open VR Viewer </a>
	</div>
</main>
