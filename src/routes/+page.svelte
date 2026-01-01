<script lang="ts">
	import ModelViewer from '$lib/components/ModelViewer.svelte';
	import { pipeline } from '$lib/stores/pipeline.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import * as Progress from '$lib/components/ui/progress';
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
				{#if pipeline.isProcessing}
					<div class="space-y-2">
						<p class="text-muted-foreground text-sm">
							{pipeline.step.replace('-', ' ').toUpperCase()}
						</p>
						<Progress.Root value={pipeline.progress} class="w-full" />
					</div>
				{:else}
					<Button data-variant="pipeline" class="w-full">Upload Image</Button>
				{/if}

				{#if pipeline.error}
					<p class="text-destructive text-sm">{pipeline.error}</p>
				{/if}

				{#if pipeline.logs.length > 0}
					<div class="bg-muted mt-4 max-h-32 overflow-y-auto rounded-md p-3">
						{#each pipeline.logs as log}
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
					{:else}
						Waiting for model...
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
		<a href="/vr" class="text-accent hover:underline"> Open VR Viewer </a>
	</div>
</main>
