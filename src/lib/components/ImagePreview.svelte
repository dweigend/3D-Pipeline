<script lang="ts">
	import { cn } from '$lib/utils.js';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';

	interface Props {
		imageUrl: string;
		onContinue: () => void;
		onClear: () => void;
		isProcessing?: boolean;
		class?: string;
	}

	let { imageUrl, onContinue, onClear, isProcessing = false, class: className }: Props = $props();
</script>

<Card.Root data-slot="image-preview" class={cn('overflow-hidden', className)}>
	<Card.Content class="p-4">
		<div class="relative aspect-square overflow-hidden rounded-md">
			<img src={imageUrl} alt="Source for 3D generation" class="h-full w-full object-cover" />
		</div>

		<div class="mt-4 flex gap-2">
			<Button data-variant="pipeline" class="flex-1" onclick={onContinue} disabled={isProcessing}>
				{isProcessing ? 'Processing...' : 'Generate 3D Model'}
			</Button>
			<Button variant="outline" onclick={onClear} disabled={isProcessing}>Clear</Button>
		</div>
	</Card.Content>
</Card.Root>
