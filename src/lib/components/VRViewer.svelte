<script lang="ts">
	import { Canvas, T } from '@threlte/core';
	import { XR, VRButton, Controller, Hand } from '@threlte/xr';
	import { useGltf } from '@threlte/extras';

	interface Props {
		modelUrl?: string;
	}

	let { modelUrl }: Props = $props();

	const gltf = $derived(modelUrl ? useGltf(modelUrl) : null);
</script>

<VRButton />

<div data-viewer class="h-full min-h-[600px] w-full">
	<Canvas>
		<!-- Camera works in both VR and desktop -->
		<T.PerspectiveCamera makeDefault position={[0, 1.6, 3]} />

		<!-- XR context for VR controllers (renders when in VR session) -->
		<XR>
			<Controller left />
			<Controller right />
			<Hand left />
			<Hand right />
		</XR>

		<!-- Scene renders in both VR and desktop -->
		<T.AmbientLight intensity={0.5} />
		<T.DirectionalLight position={[5, 5, 5]} intensity={1} />

		<!-- Model or placeholder -->
		{#if gltf}
			{#await gltf then value}
				<T is={value.scene} position={[0, 0, -2]} />
			{/await}
		{:else}
			<T.Mesh position={[0, 1, -2]}>
				<T.BoxGeometry />
				<T.MeshStandardMaterial color="purple" />
			</T.Mesh>
		{/if}

		<!-- Floor -->
		<T.Mesh rotation.x={-Math.PI / 2} receiveShadow>
			<T.PlaneGeometry args={[10, 10]} />
			<T.MeshStandardMaterial color="#333" />
		</T.Mesh>
	</Canvas>
</div>
