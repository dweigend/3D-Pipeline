<script lang="ts">
	import VRViewer from '$lib/components/VRViewer.svelte';
	import { pipeline } from '$lib/stores/pipeline.svelte';
</script>

<svelte:head>
	<title>VR Viewer - 3D Pipeline</title>
</svelte:head>

<main class="h-screen w-screen">
	<VRViewer modelUrl={pipeline.modelUrl ?? undefined} />
</main>
