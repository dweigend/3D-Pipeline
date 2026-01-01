<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="theme-color" content="#0a0a0a" />
</svelte:head>

<div class="bg-background text-foreground min-h-screen">
	{@render children()}
</div>
