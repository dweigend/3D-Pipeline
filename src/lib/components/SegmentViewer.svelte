<script lang="ts">
import { Check, Download } from 'lucide-svelte';
import { Button } from '$lib/components/ui/button';
import * as Card from '$lib/components/ui/card';
import type { SegmentedPart } from '$lib/stores/pipeline.svelte';
import { cn } from '$lib/utils.js';

interface Props {
	parts: SegmentedPart[];
	bestIndex: number;
	selectedIndex: number | null;
	onSelect: (index: number) => void;
	class?: string;
}

const { parts, bestIndex, selectedIndex, onSelect, class: className }: Props = $props();

function formatIoU(score: number): string {
	return (score * 100).toFixed(1) + '%';
}

function handleDownload(url: string, index: number) {
	const link = document.createElement('a');
	link.href = url;
	link.download = `segment-${index}.glb`;
	link.click();
}
</script>

<Card.Root data-slot="segment-viewer" class={cn('overflow-hidden', className)}>
	<Card.Header>
		<Card.Title>Segmentation Options</Card.Title>
		<Card.Description>3 segmentation variants with quality scores (IoU)</Card.Description>
	</Card.Header>
	<Card.Content class="p-4 pt-0">
		<div class="space-y-2">
			{#each parts as part}
				<button
					type="button"
					class={cn(
						'w-full rounded-lg border p-3 text-left transition-colors',
						selectedIndex === part.index
							? 'border-primary bg-primary/10'
							: 'border-border hover:border-primary/50'
					)}
					onclick={() => onSelect(part.index)}
				>
					<div class="flex items-center justify-between">
						<div class="flex items-center gap-2">
							<span class="font-medium">Option {part.index}</span>
							{#if part.index === bestIndex}
								<span class="rounded bg-green-500/20 px-2 py-0.5 text-xs text-green-500">
									Best
								</span>
							{/if}
						</div>
						<div class="flex items-center gap-2">
							<span class="text-sm text-muted-foreground">
								IoU: {formatIoU(part.iouScore)}
							</span>
							{#if selectedIndex === part.index}
								<Check class="h-4 w-4 text-primary" />
							{/if}
						</div>
					</div>
				</button>
			{/each}
		</div>

		{#if selectedIndex !== null}
			{@const selectedPart = parts.find((p) => p.index === selectedIndex)}
			{#if selectedPart}
				<div class="mt-4">
					<Button
						variant="outline"
						class="w-full"
						onclick={() => handleDownload(selectedPart.url, selectedPart.index)}
					>
						<Download class="mr-2 h-4 w-4" />
						Download Selected Part
					</Button>
				</div>
			{/if}
		{/if}
	</Card.Content>
</Card.Root>
