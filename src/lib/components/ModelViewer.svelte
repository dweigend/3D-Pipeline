<script lang="ts">
	import { Canvas } from '@threlte/core';
	import { T } from '@threlte/core';
	import { OrbitControls, useGltf } from '@threlte/extras';

	interface Props {
		modelUrl?: string;
	}

	let { modelUrl }: Props = $props();

	const gltf = $derived(modelUrl ? useGltf(modelUrl) : null);
</script>

<div data-viewer class="h-full min-h-[400px] w-full">
	<Canvas>
		<T.PerspectiveCamera makeDefault position={[0, 1.5, 3]} fov={50}>
			<OrbitControls enableDamping />
		</T.PerspectiveCamera>

		<T.AmbientLight intensity={0.5} />
		<T.DirectionalLight position={[5, 5, 5]} intensity={1} castShadow />

		{#if gltf}
			{#await gltf}
				<!-- Loading placeholder -->
				<T.Mesh>
					<T.BoxGeometry args={[0.5, 0.5, 0.5]} />
					<T.MeshStandardMaterial color="#666" wireframe />
				</T.Mesh>
			{:then value}
				<T is={value.scene} />
			{/await}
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
