<script lang="ts">
import { AlertCircle, CheckCircle, ChevronDown, ChevronUp, Info } from 'lucide-svelte';
import { type LogType, pipeline } from '$lib/stores/pipeline.svelte';

// biome-ignore lint/style/useConst: $state requires let
let expanded = $state(true);
// biome-ignore lint/style/useConst: $state requires let for bind:this
let logContainer: HTMLDivElement | undefined = $state();

const iconMap: Record<LogType, typeof Info> = {
	info: Info,
	success: CheckCircle,
	warning: AlertCircle,
	error: AlertCircle,
};

function formatTime(date: Date): string {
	return date.toLocaleTimeString('de-DE', {
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
	});
}

function scrollToBottom() {
	if (logContainer) {
		logContainer.scrollTop = logContainer.scrollHeight;
	}
}

$effect(() => {
	if (pipeline.logs.length > 0 && expanded) {
		scrollToBottom();
	}
});
</script>

<div class="activity-log" data-expanded={expanded}>
	<button class="log-header" onclick={() => (expanded = !expanded)}>
		<span class="log-title">Activity Log</span>
		<span class="log-count">{pipeline.logs.length}</span>
		{#if expanded}
			<ChevronDown size={16} />
		{:else}
			<ChevronUp size={16} />
		{/if}
	</button>

	{#if expanded}
		<div class="log-content" bind:this={logContainer}>
			{#if pipeline.logs.length === 0}
				<p class="log-empty">No activity yet</p>
			{:else}
				{#each pipeline.logs as entry, i (i)}
					<div class="log-entry" data-type={entry.type}>
						<svelte:component this={iconMap[entry.type]} size={14} />
						<span class="log-time">{formatTime(entry.timestamp)}</span>
						<span class="log-message">{entry.message}</span>
					</div>
				{/each}
			{/if}
		</div>
	{/if}
</div>

<style>
	.activity-log {
		border: 1px solid var(--border);
		border-radius: var(--radius);
		overflow: hidden;
		background: var(--card);
		margin-top: 1rem;
	}

	.log-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
		padding: 0.75rem 1rem;
		background: transparent;
		border: none;
		cursor: pointer;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--foreground);
		text-align: left;
	}

	.log-header:hover {
		background: var(--muted);
	}

	.log-title {
		flex: 1;
	}

	.log-count {
		font-size: 0.75rem;
		padding: 0.125rem 0.5rem;
		border-radius: 999px;
		background: var(--muted);
		color: var(--muted-foreground);
	}

	.log-content {
		max-height: 200px;
		overflow-y: auto;
		padding: 0.5rem;
		border-top: 1px solid var(--border);
		background: var(--muted);
	}

	.log-empty {
		text-align: center;
		color: var(--muted-foreground);
		font-size: 0.75rem;
		padding: 1rem;
	}

	.log-entry {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		padding: 0.375rem 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		border-radius: calc(var(--radius) - 2px);
	}

	.log-entry:hover {
		background: oklch(from var(--background) l c h / 0.5);
	}

	.log-entry[data-type='info'] {
		color: var(--muted-foreground);
	}

	.log-entry[data-type='success'] {
		color: var(--accent);
	}

	.log-entry[data-type='warning'] {
		color: oklch(0.75 0.15 65);
	}

	.log-entry[data-type='error'] {
		color: var(--destructive);
	}

	.log-time {
		color: var(--muted-foreground);
		opacity: 0.7;
		flex-shrink: 0;
	}

	.log-message {
		flex: 1;
		word-break: break-word;
	}
</style>
