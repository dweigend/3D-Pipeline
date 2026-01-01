# Plan: 3D Pipeline - Session 1 Foundation Setup

## Goal

Refine the concept, create all essential files for development start, and set up the foundation (fal.ai, Threlte XR, shadcn-svelte, OKLCH theme).

---

## Research Findings (2025)

### fal.ai Client

- **Package**: `@fal-ai/client` (deprecated: `@fal-ai/serverless-client`)
- **Auth**: `FAL_KEY` environment variable (server-side only!)
- **API Pattern**: `fal.subscribe("fal-ai/model", { input, onQueueUpdate })`
- **Hunyuan3D-2.1** (June 2025): New PBR model, VAE encoder
- **LowPoly Mode**: 12.5k triangles - ideal for VR/Meta Quest
- **License Note**: Open source version restricted in EU/UK/SK

### Threlte GLB Loading

```svelte
import {useGltf} from '@threlte/extras' const gltf = useGltf('/model.glb')

{#await gltf}
	<LoadingPlaceholder />
{:then value}
	<T is={value.scene} />
{/await}
```

- DRACO compression support via `dracoLoader` prop
- `bind:gltf`, `bind:scene`, `bind:animations` for access

### shadcn-svelte + OKLCH (Native Support!)

- Already uses OKLCH colors in latest version
- Tailwind CSS 4: `@import "tailwindcss"` + `@import "tw-animate-css"`
- Dark mode: `@custom-variant dark (&:is(.dark *))`
- Theme: `@theme inline` directive with CSS variables

---

## Files to Create/Modify

### 1. Project Documentation

| File               | Purpose                                |
| ------------------ | -------------------------------------- |
| `CLAUDE.md`        | Project-specific rules and conventions |
| `dev/UEBERGABE.md` | Update with Session 1 progress         |
| `.env.example`     | Template for environment variables     |

### 2. Dependencies to Install

```bash
# 3D Viewer (Threlte + Three.js)
bun add @threlte/core @threlte/extras @threlte/xr three
bun add -D @types/three

# fal.ai Client
bun add @fal-ai/client

# UI Components
bunx shadcn-svelte@latest init
bun add bits-ui
```

### 3. Core Files Structure

```
src/
├── lib/
│   ├── api/
│   │   └── fal-client.ts          # fal.ai wrapper with queue/subscribe
│   ├── components/
│   │   └── ModelViewer.svelte     # Basic Threlte 3D viewer
│   └── stores/
│       └── pipeline.svelte.ts     # Rune-based state management
├── routes/
│   ├── +layout.svelte             # Update with theme provider
│   ├── +page.svelte               # Main pipeline UI
│   └── api/
│       └── health/+server.ts      # API health check
├── app.css                        # OKLCH theme + data-attribute styles
└── app.d.ts                       # Global types (FAL_KEY, etc.)
```

---

## Implementation Steps

### Step 1: Create CLAUDE.md

````markdown
# 3D Pipeline Project

## Commands

bun dev # Dev server (localhost:5173)
bun build # Production build
bun check # TypeScript check
bun lint # Prettier + ESLint
bun format # Auto-format

## Core Rules

### 1. UI Components

- **shadcn-svelte**: Main UI library (Button, Card, Progress, Tabs, Slider)
- **bits-ui**: Custom-styled components only

### 2. Styles in app.css only

```svelte
// ✅ CORRECT - data-attributes
<Button.Root data-variant="pipeline">Generate</Button.Root>

// ❌ WRONG - inline Tailwind
<Button.Root class="bg-blue-500 px-4">Generate</Button.Root>
```
````

### 3. Style via data-attributes

```css
/* app.css */
[data-button-root][data-variant='pipeline'] {
	@apply bg-accent text-accent-foreground;
}
```

## Tech Stack

- SvelteKit 2 + Svelte 5 (runes)
- TypeScript strict
- Tailwind CSS 4 + OKLCH theme
- Threlte + @threlte/xr (3D/VR)
- @fal-ai/client (AI APIs)

## Code Standards

- **Language**: EN (code, comments, docs)
- **Clean Code**: Single responsibility, early returns, <20 lines per function
- **Separation of Concerns**: Components, stores, API clients separate
- **No inline styles**: All styling via app.css + data-attributes

## API Architecture

- Server routes in `src/routes/api/` (protects FAL_KEY)
- Client uses `$lib/api/` wrappers
- Never expose API keys to browser

````

### Step 2: Install Dependencies
```bash
# Threlte + Three.js (with XR for VR support)
bun add @threlte/core @threlte/extras @threlte/xr three
bun add -D @types/three

# fal.ai
bun add @fal-ai/client

# shadcn-svelte init + Pipeline components
bunx shadcn-svelte@latest init
bunx shadcn-svelte@latest add button card progress tabs slider

# bits-ui (for custom-styled components)
bun add bits-ui
````

### Step 3: Create .env.example

```env
FAL_KEY=your_fal_ai_key_here
```

### Step 4: Create fal-client.ts

```typescript
// src/lib/api/fal-client.ts
import { fal } from '@fal-ai/client';

// Types for API responses
export interface Hunyuan3DInput {
	input_image_url: string;
	generate_type?: 'Normal' | 'LowPoly'; // LowPoly = 12.5k triangles for VR
	enable_pbr?: boolean;
}

export interface Hunyuan3DOutput {
	mesh: { url: string; content_type: string };
	textures?: Array<{ url: string }>;
}

// Queue subscription with progress tracking
export async function generate3DModel(
	imageUrl: string,
	options: { lowPoly?: boolean; onProgress?: (status: string, logs?: string[]) => void }
): Promise<Hunyuan3DOutput> {
	const result = await fal.subscribe('fal-ai/hunyuan3d-v3/image-to-3d', {
		input: {
			input_image_url: imageUrl,
			generate_type: options.lowPoly ? 'LowPoly' : 'Normal',
			enable_pbr: true
		} satisfies Hunyuan3DInput,
		logs: true,
		onQueueUpdate: (update) => {
			if (update.status === 'IN_PROGRESS' && options.onProgress) {
				const logs = update.logs?.map((l) => l.message) ?? [];
				options.onProgress(update.status, logs);
			}
		}
	});
	return result as Hunyuan3DOutput;
}
```

### Step 5: Create ModelViewer.svelte

```svelte
<script lang="ts">
	import { Canvas, T } from '@threlte/core';
	import { OrbitControls, useGltf } from '@threlte/extras';

	interface Props {
		modelUrl?: string;
	}
	let { modelUrl }: Props = $props();

	const gltf = $derived(modelUrl ? useGltf(modelUrl) : null);
</script>

<div class="h-full w-full">
	<Canvas>
		<T.PerspectiveCamera makeDefault position={[0, 1.5, 3]} fov={50} />
		<OrbitControls enableDamping />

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
```

### Step 5b: Create VRViewer.svelte (Basic VR Ready)

```svelte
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

<Canvas>
	<XR>
		<T.PerspectiveCamera makeDefault position={[0, 1.6, 3]} />

		<!-- Controllers with visual feedback -->
		<Controller left />
		<Controller right />
		<Hand left />
		<Hand right />

		<!-- Lighting -->
		<T.AmbientLight intensity={0.5} />
		<T.DirectionalLight position={[5, 5, 5]} />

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

		<!-- VR floor -->
		<T.Mesh rotation.x={-Math.PI / 2} receiveShadow>
			<T.PlaneGeometry args={[10, 10]} />
			<T.MeshStandardMaterial color="#333" />
		</T.Mesh>
	</XR>
</Canvas>
```

### Step 6: Create pipeline.svelte.ts

```typescript
// src/lib/stores/pipeline.svelte.ts

export type PipelineStep = 'idle' | 'uploading' | 'generating-3d' | 'optimizing' | 'complete';

export interface PipelineState {
	step: PipelineStep;
	progress: number; // 0-100
	logs: string[];
	sourceImageUrl: string | null;
	modelUrl: string | null;
	error: string | null;
}

// Svelte 5 rune-based store
function createPipelineStore() {
	let state = $state<PipelineState>({
		step: 'idle',
		progress: 0,
		logs: [],
		sourceImageUrl: null,
		modelUrl: null,
		error: null
	});

	return {
		get state() {
			return state;
		},

		setStep(step: PipelineStep) {
			state.step = step;
			state.error = null;
		},

		setProgress(progress: number, log?: string) {
			state.progress = Math.min(100, Math.max(0, progress));
			if (log) state.logs = [...state.logs, log];
		},

		setSourceImage(url: string) {
			state.sourceImageUrl = url;
		},

		setModel(url: string) {
			state.modelUrl = url;
			state.step = 'complete';
			state.progress = 100;
		},

		setError(error: string) {
			state.error = error;
			state.step = 'idle';
		},

		reset() {
			state = {
				step: 'idle',
				progress: 0,
				logs: [],
				sourceImageUrl: null,
				modelUrl: null,
				error: null
			};
		}
	};
}

export const pipeline = createPipelineStore();
```

### Step 7: Setup OKLCH Theme in app.css

shadcn-svelte native OKLCH theme (no conversion needed!):

```css
@import 'tailwindcss';
@import 'tw-animate-css';

@custom-variant dark (&:is(.dark *));

:root {
	--radius: 0.625rem;
	--background: oklch(1 0 0);
	--foreground: oklch(0.145 0 0);
	--card: oklch(1 0 0);
	--card-foreground: oklch(0.145 0 0);
	--primary: oklch(0.205 0 0);
	--primary-foreground: oklch(0.985 0 0);
	--secondary: oklch(0.97 0 0);
	--secondary-foreground: oklch(0.205 0 0);
	--muted: oklch(0.97 0 0);
	--muted-foreground: oklch(0.556 0 0);
	--accent: oklch(0.55 0.2 250); /* Blue accent for 3D Pipeline */
	--accent-foreground: oklch(0.985 0 0);
	--destructive: oklch(0.577 0.245 27.325);
	--border: oklch(0.922 0 0);
	--input: oklch(0.922 0 0);
	--ring: oklch(0.708 0 0);
}

.dark {
	--background: oklch(0.145 0 0);
	--foreground: oklch(0.985 0 0);
	--card: oklch(0.205 0 0);
	--card-foreground: oklch(0.985 0 0);
	--primary: oklch(0.922 0 0);
	--primary-foreground: oklch(0.205 0 0);
	--secondary: oklch(0.269 0 0);
	--secondary-foreground: oklch(0.985 0 0);
	--muted: oklch(0.269 0 0);
	--muted-foreground: oklch(0.708 0 0);
	--accent: oklch(0.6 0.2 250); /* Brighter blue in dark mode */
	--accent-foreground: oklch(0.985 0 0);
	--destructive: oklch(0.704 0.191 22.216);
	--border: oklch(1 0 0 / 10%);
	--input: oklch(1 0 0 / 15%);
	--ring: oklch(0.556 0 0);
}

@theme inline {
	--radius-sm: calc(var(--radius) - 4px);
	--radius-md: calc(var(--radius) - 2px);
	--radius-lg: var(--radius);
	--radius-xl: calc(var(--radius) + 4px);
	--color-background: var(--background);
	--color-foreground: var(--foreground);
	/* ... all other color mappings ... */
}

@layer base {
	* {
		@apply border-border outline-ring/50;
	}
	body {
		@apply bg-background text-foreground;
	}
}

/* bits-ui data-attribute patterns */
[data-button-root][data-variant='pipeline'] {
	@apply bg-accent text-accent-foreground hover:bg-accent/90;
}
```

### Step 8: Update Existing Files

- `+layout.svelte`: Add theme provider, meta tags
- `+page.svelte`: Basic pipeline UI skeleton
- `app.d.ts`: Add env type declarations

### Step 9: Create API Health Check

- `/api/health/+server.ts`: Verify fal.ai connection

### Step 10: Update Documentation

- `dev/UEBERGABE.md`: Document Session 1 completion
- `dev/ROADMAP.md`: Mark Session 1 tasks as done

---

## Critical Files

| File                                    | Action                                 |
| --------------------------------------- | -------------------------------------- |
| `CLAUDE.md`                             | CREATE - Project rules                 |
| `src/lib/api/fal-client.ts`             | CREATE - fal.ai wrapper                |
| `src/lib/components/ModelViewer.svelte` | CREATE - 3D viewer                     |
| `src/lib/components/VRViewer.svelte`    | CREATE - WebXR/VR viewer               |
| `src/lib/stores/pipeline.svelte.ts`     | CREATE - State store                   |
| `src/app.css`                           | MODIFY - OKLCH theme + data-attributes |
| `src/routes/+layout.svelte`             | MODIFY - Theme setup                   |
| `src/routes/+page.svelte`               | MODIFY - Pipeline UI skeleton          |
| `src/routes/vr/+page.svelte`            | CREATE - VR-optimized view             |
| `.env.example`                          | CREATE - Env template                  |
| `package.json`                          | MODIFY - Add dependencies              |
| `components.json`                       | CREATE - shadcn-svelte config          |

---

## Validation Checklist

- [ ] `bun dev` starts without errors
- [ ] `bun check` passes TypeScript
- [ ] `bun lint` passes formatting
- [ ] ModelViewer renders a test cube
- [ ] VRViewer shows VRButton (on supported browsers)
- [ ] fal.ai client imports correctly
- [ ] Dark/light theme works via system preference
- [ ] shadcn-svelte components (Button, Card, Progress, Tabs, Slider) render

## User Decisions (Confirmed)

- **UI Components**: Pipeline Set (Button, Card, Progress, Tabs, Slider)
- **Theme**: Neutral gray-based with accent color
- **VR**: Basic VR ready in Session 1

---

## Sources

- [Hunyuan3D V3 Image-to-3D API](https://fal.ai/models/fal-ai/hunyuan3d-v3/image-to-3d/api)
- [Hunyuan 3D v3 Prompt Guide](https://fal.ai/learn/devs/hunyuan-3d-v3-prompt-guide)
- [fal-ai/fal-js GitHub](https://github.com/fal-ai/fal-js)
- [Threlte Documentation](https://threlte.xyz)
- [shadcn-svelte Documentation](https://shadcn-svelte.com)
- [Tailwind CSS v4 Migration](https://github.com/huntabyte/shadcn-svelte/blob/main/docs/content/migration/tailwind-v4.md)
