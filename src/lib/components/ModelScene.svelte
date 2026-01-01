<script lang="ts">
	import { T } from '@threlte/core';
	import { useGltf } from '@threlte/extras';

	interface Props {
		modelUrl: string;
	}

	let { modelUrl }: Props = $props();

	const gltf = useGltf(modelUrl);
</script>

<!-- eslint-disable-next-line svelte/require-store-reactive-access -->
{#await gltf}
	<!-- Loading placeholder -->
	<T.Mesh>
		<T.BoxGeometry args={[0.5, 0.5, 0.5]} />
		<T.MeshStandardMaterial color="#666" wireframe />
	</T.Mesh>
{:then value}
	<T is={value.scene} />
{/await}
