<script lang="ts">
import { Button } from '$lib/components/ui/button';
import * as Card from '$lib/components/ui/card';
import type { MultiViewModel, MultiViewUrls, ViewId } from '$lib/stores/pipeline.svelte';
import { cn } from '$lib/utils.js';

interface Props {
	views: MultiViewUrls;
	onGenerate3D: () => void;
	onClear: () => void;
	onRegenerateView?: (viewId: ViewId, model: MultiViewModel) => void;
	isProcessing?: boolean;
	regeneratingViewId?: ViewId | null;
	class?: string;
}

const {
	views,
	onGenerate3D,
	onClear,
	onRegenerateView,
	isProcessing = false,
	regeneratingViewId = null,
	class: className,
}: Props = $props();

// View configuration
const viewConfig = [
	{ key: 'front' as const, label: 'Front', canRegenerate: false },
	{ key: 'right' as const, label: 'Right', canRegenerate: true },
	{ key: 'back' as const, label: 'Back', canRegenerate: true },
	{ key: 'left' as const, label: 'Left', canRegenerate: true },
];

// Dropdown state
let openDropdownId = $state<ViewId | null>(null);

function toggleDropdown(viewId: ViewId) {
	openDropdownId = openDropdownId === viewId ? null : viewId;
}

function handleRegenerate(viewId: ViewId, model: MultiViewModel) {
	openDropdownId = null;
	onRegenerateView?.(viewId, model);
}

function closeDropdown() {
	openDropdownId = null;
}
</script>

<svelte:window onclick={closeDropdown} />

<Card.Root data-slot="multiview-preview" class={cn('overflow-hidden', className)}>
	<Card.Header>
		<Card.Title>Multi-View Preview</Card.Title>
		<Card.Description>4 views for 3D reconstruction (Front = original)</Card.Description>
	</Card.Header>
	<Card.Content class="p-4 pt-0">
		<div class="grid grid-cols-2 gap-2">
			{#each viewConfig as view}
				<div class="relative aspect-square overflow-hidden rounded-md">
					<img
						src={views[view.key]}
						alt="{view.label} view"
						class={cn(
							'h-full w-full object-cover transition-opacity',
							regeneratingViewId === view.key && 'opacity-50'
						)}
					/>

					<!-- Label + Regenerate button -->
					<div class="absolute bottom-1 left-1 right-1 flex items-center justify-between">
						<span class="rounded bg-black/60 px-2 py-0.5 text-xs text-white">
							{view.label}
						</span>

						{#if view.canRegenerate && onRegenerateView}
							<!-- Regenerate dropdown -->
							<div class="relative" onclick={(e) => e.stopPropagation()}>
								<button
									type="button"
									class="rounded bg-black/60 px-2 py-0.5 text-xs text-white hover:bg-black/80 disabled:opacity-50"
									onclick={() => toggleDropdown(view.key)}
									disabled={isProcessing || regeneratingViewId !== null}
								>
									↻
								</button>

								{#if openDropdownId === view.key}
									<div class="absolute bottom-full right-0 mb-1 w-36 rounded bg-black/90 p-1 shadow-lg">
										<button
											type="button"
											class="w-full rounded px-2 py-1 text-left text-xs text-white hover:bg-white/10"
											onclick={() => handleRegenerate(view.key, 'qwen')}
										>
											Qwen (Default)
										</button>
										<button
											type="button"
											class="w-full rounded px-2 py-1 text-left text-xs text-white hover:bg-white/10"
											onclick={() => handleRegenerate(view.key, 'nano-banana')}
										>
											Nano Banana Pro
										</button>
									</div>
								{/if}
							</div>
						{/if}
					</div>

					<!-- Loading overlay -->
					{#if regeneratingViewId === view.key}
						<div class="absolute inset-0 flex items-center justify-center bg-black/40">
							<span class="text-sm text-white">Regenerating...</span>
						</div>
					{/if}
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
