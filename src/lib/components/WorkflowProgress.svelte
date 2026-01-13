<script lang="ts">
import { Check } from 'lucide-svelte';
import { type PipelineStep, pipeline } from '$lib/stores/pipeline.svelte';

interface WorkflowStep {
	id: string;
	label: string;
	steps: PipelineStep[];
}

const WORKFLOW_STEPS: WorkflowStep[] = [
	{ id: 'image', label: 'Image', steps: ['uploading', 'generating-image'] },
	{ id: 'views', label: 'Views', steps: ['generating-views', 'regenerating-view'] },
	{ id: '3d', label: '3D', steps: ['generating-3d'] },
	{ id: 'optimize', label: 'Optimize', steps: ['optimizing'] },
	{ id: 'parts', label: 'Parts', steps: ['segmenting'] },
];

function getStepStatus(
	step: WorkflowStep,
	currentStep: PipelineStep
): 'pending' | 'active' | 'completed' {
	const stepIndex = WORKFLOW_STEPS.indexOf(step);
	const currentStepIndex = WORKFLOW_STEPS.findIndex((s) => s.steps.includes(currentStep));

	if (currentStep === 'complete') return 'completed';
	if (currentStep === 'idle') {
		if (pipeline.hasSegmentedParts && stepIndex <= 4) return 'completed';
		if (pipeline.optimizedModelUrl && stepIndex <= 3) return 'completed';
		if (pipeline.modelUrl && stepIndex <= 2) return 'completed';
		if (pipeline.multiViewUrls && stepIndex <= 1) return 'completed';
		if (pipeline.sourceImageUrl && stepIndex === 0) return 'completed';
		return 'pending';
	}
	if (step.steps.includes(currentStep)) return 'active';
	if (stepIndex < currentStepIndex) return 'completed';
	return 'pending';
}
</script>

<div class="workflow-progress">
	{#each WORKFLOW_STEPS as step, i (step.id)}
		{@const status = getStepStatus(step, pipeline.step)}
		<div class="workflow-step" data-status={status}>
			<div class="step-indicator">
				{#if status === 'completed'}
					<Check size={14} strokeWidth={3} />
				{:else}
					<span class="step-number">{i + 1}</span>
				{/if}
			</div>
			<span class="step-label">{step.label}</span>
		</div>
		{#if i < WORKFLOW_STEPS.length - 1}
			<div class="step-connector" data-completed={status === 'completed'}></div>
		{/if}
	{/each}
</div>

<style>
	.workflow-progress {
		display: flex;
		align-items: center;
		gap: 0;
		padding: 1rem 0;
	}

	.workflow-step {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex-shrink: 0;
	}

	.step-indicator {
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.75rem;
		font-weight: 600;
		transition: all 0.2s ease;
	}

	.workflow-step[data-status='pending'] .step-indicator {
		background: var(--muted);
		color: var(--muted-foreground);
	}

	.workflow-step[data-status='active'] .step-indicator {
		background: var(--primary);
		color: var(--primary-foreground);
		box-shadow: 0 0 0 4px oklch(from var(--primary) l c h / 0.2);
	}

	.workflow-step[data-status='completed'] .step-indicator {
		background: var(--accent);
		color: var(--accent-foreground);
	}

	.step-label {
		font-size: 0.75rem;
		color: var(--muted-foreground);
		white-space: nowrap;
	}

	.workflow-step[data-status='active'] .step-label {
		color: var(--foreground);
		font-weight: 500;
	}

	.workflow-step[data-status='completed'] .step-label {
		color: var(--accent);
	}

	.step-connector {
		flex: 1;
		height: 2px;
		min-width: 2rem;
		background: var(--muted);
		margin-bottom: 1.5rem;
		transition: background 0.2s ease;
	}

	.step-connector[data-completed='true'] {
		background: var(--accent);
	}
</style>
