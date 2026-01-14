/**
 * Prompt Builder Utility
 * Combines subject + morphological box selections into final prompt
 */

import {
	PIPELINE_SUFFIX,
	PROMPT_CATEGORIES,
	type PromptSelections,
} from '$lib/config/prompt-builder';

/**
 * Build final prompt from subject and category selections
 */
export function buildPrompt(subject: string, selections: PromptSelections): string {
	const fragments: string[] = [];

	// Add subject first
	if (subject.trim()) {
		fragments.push(subject.trim());
	}

	// Add selected prompt fragments from each category
	for (const category of PROMPT_CATEGORIES) {
		const selectedOptionId = selections[category.id];
		if (!selectedOptionId) continue;

		const option = category.options.find((o) => o.id === selectedOptionId);
		if (option) {
			fragments.push(option.promptFragment);
		}
	}

	// Combine fragments and add pipeline suffix
	const prompt = fragments.join(', ');
	return prompt + PIPELINE_SUFFIX;
}

/**
 * Get label for a selected option
 */
export function getSelectionLabel(categoryId: string, optionId: string): string | undefined {
	const category = PROMPT_CATEGORIES.find((c) => c.id === categoryId);
	if (!category) return undefined;

	const option = category.options.find((o) => o.id === optionId);
	return option?.label;
}

/**
 * Validate selections - check if required categories are selected
 */
export function validateSelections(selections: PromptSelections): {
	valid: boolean;
	missing: string[];
} {
	const missing: string[] = [];

	for (const category of PROMPT_CATEGORIES) {
		if (category.required && !selections[category.id]) {
			missing.push(category.label);
		}
	}

	return {
		valid: missing.length === 0,
		missing,
	};
}
