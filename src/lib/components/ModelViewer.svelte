<script lang="ts">
	import { Canvas } from '@threlte/core';
	import { T } from '@threlte/core';
	import { OrbitControls } from '@threlte/extras';
	import ModelScene from './ModelScene.svelte';

	interface Props {
		modelUrl?: string;
	}

	let { modelUrl }: Props = $props();
</script>

<div data-viewer class="h-full min-h-[400px] w-full">
	<Canvas>
		<T.PerspectiveCamera makeDefault position={[0, 1.5, 3]} fov={50}>
			<OrbitControls enableDamping />
		</T.PerspectiveCamera>

		<T.AmbientLight intensity={0.5} />
		<T.DirectionalLight position={[5, 5, 5]} intensity={1} castShadow />

		{#if modelUrl}
			<ModelScene {modelUrl} />
		{:else}
			<!-- Default cube when no model -->
			<T.Mesh>
				<T.BoxGeometry />
				<T.MeshStandardMaterial color="hotpink" />
			</T.Mesh>
		{/if}

		<T.GridHelper args={[10, 10]} />
	</Canvas>
</div>
