<script lang="ts">
import { Button } from '$lib/components/ui/button';
import * as Card from '$lib/components/ui/card';
import type { MultiViewUrls } from '$lib/stores/pipeline.svelte';
import { cn } from '$lib/utils.js';

interface Props {
	views: MultiViewUrls;
	onGenerate3D: () => void;
	onClear: () => void;
	isProcessing?: boolean;
	class?: string;
}

const { views, onGenerate3D, onClear, isProcessing = false, class: className }: Props = $props();

const viewLabels = ['Front', 'Right', 'Back', 'Left'] as const;
const viewKeys = ['front', 'right', 'back', 'left'] as const;
</script>

<Card.Root data-slot="multiview-preview" class={cn('overflow-hidden', className)}>
	<Card.Header>
		<Card.Title>Multi-View Preview</Card.Title>
		<Card.Description>4 views generated for 3D reconstruction</Card.Description>
	</Card.Header>
	<Card.Content class="p-4 pt-0">
		<div class="grid grid-cols-2 gap-2">
			{#each viewKeys as key, i}
				<div class="relative aspect-square overflow-hidden rounded-md">
					<img
						src={views[key]}
						alt="{viewLabels[i]} view"
						class="h-full w-full object-cover"
					/>
					<span class="absolute bottom-1 left-1 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
						{viewLabels[i]}
					</span>
				</div>
			{/each}
		</div>

		<div class="mt-4 flex gap-2">
			<Button data-variant="pipeline" class="flex-1" onclick={onGenerate3D} disabled={isProcessing}>
				{isProcessing ? 'Processing...' : 'Generate 3D Model'}
			</Button>
			<Button variant="outline" onclick={onClear} disabled={isProcessing}>Clear</Button>
		</div>
	</Card.Content>
</Card.Root>
