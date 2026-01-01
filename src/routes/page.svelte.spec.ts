import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Page from './+page.svelte';

describe('/+page.svelte', () => {
	it('should render h1', async () => {
		const { getByRole } = render(Page);
		const heading = getByRole('heading', { level: 1 });
		await expect.element(heading).toBeInTheDocument();
	});
});
