<script lang="ts">
import { Button } from '$lib/components/ui/button';
import { Textarea } from '$lib/components/ui/textarea';
import { cn } from '$lib/utils.js';

interface Props {
	onGenerate: (prompt: string) => Promise<void>;
	disabled?: boolean;
	class?: string;
}

const { onGenerate, disabled = false, class: className }: Props = $props();

// biome-ignore lint/style/useConst: $state with bind requires let
let prompt = $state('');
let isGenerating = $state(false);

async function handleSubmit(event: Event) {
	event.preventDefault();
	if (!prompt.trim() || disabled || isGenerating) return;

	isGenerating = true;
	try {
		await onGenerate(prompt.trim());
	} finally {
		isGenerating = false;
	}
}

const isDisabled = $derived(disabled || isGenerating || !prompt.trim());
</script>

<form onsubmit={handleSubmit} class={cn('space-y-4', className)}>
	<div class="space-y-2">
		<label for="prompt" class="text-foreground text-sm font-medium">
			Describe your 3D object
		</label>
		<Textarea
			id="prompt"
			bind:value={prompt}
			placeholder="A detailed wooden treasure chest with iron bindings..."
			rows={3}
			disabled={disabled || isGenerating}
		/>
	</div>

	<Button type="submit" data-variant="pipeline" class="w-full" disabled={isDisabled}>
		{isGenerating ? 'Generating Image...' : 'Generate Image'}
	</Button>

	<p class="text-muted-foreground text-xs">
		Tip: Describe the object clearly with materials, colors, and style.
	</p>
</form>
