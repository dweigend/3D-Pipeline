<script lang="ts">
import { Button } from '$lib/components/ui/button';
import * as Card from '$lib/components/ui/card';
import { cn } from '$lib/utils.js';

interface Props {
	imageUrl: string;
	onContinue: () => void;
	onClear: () => void;
	isProcessing?: boolean;
	buttonText?: string;
	class?: string;
}

const {
	imageUrl,
	onContinue,
	onClear,
	isProcessing = false,
	buttonText = 'Generate Views',
	class: className,
}: Props = $props();
</script>

<Card.Root data-slot="image-preview" class={cn('overflow-hidden', className)}>
	<Card.Content class="p-4">
		<div class="relative aspect-square overflow-hidden rounded-md">
			<img src={imageUrl} alt="Source for 3D generation" class="h-full w-full object-cover" />
		</div>

		<div class="mt-4 flex gap-2">
			<Button data-variant="pipeline" class="flex-1" onclick={onContinue} disabled={isProcessing}>
				{isProcessing ? 'Processing...' : buttonText}
			</Button>
			<Button variant="outline" onclick={onClear} disabled={isProcessing}>Clear</Button>
		</div>
	</Card.Content>
</Card.Root>
