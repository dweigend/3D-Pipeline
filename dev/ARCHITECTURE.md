# Architecture

System architecture for the 3D Asset Pipeline.

---

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         BROWSER                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              Svelte 5 + Threlte + WebXR                   │  │
│  │                                                           │  │
│  │  +page.svelte ──▶ Components ──▶ Stores ──▶ API Calls    │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────┬───────────────────────────────┘
                                  │ fetch()
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SVELTEKIT SERVER                              │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                   API Routes (+server.ts)                 │  │
│  │                                                           │  │
│  │  /api/generate ──▶ /api/generate-3d ──▶ /api/remesh      │  │
│  │                                                           │  │
│  │                    FAL_KEY (private)                      │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────┬───────────────────────────────┘
                                  │ @fal-ai/client
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                       fal.ai CLOUD                               │
│                                                                  │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│   │  FLUX Dev   │  │ Hunyuan3D   │  │  Meshy v5   │            │
│   │ (Text→Img)  │  │  (Img→3D)   │  │  (Remesh)   │            │
│   └─────────────┘  └─────────────┘  └─────────────┘            │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

### Pipeline Steps

```
1. INPUT                 2. IMAGE                3. 3D MODEL              4. OPTIMIZED
   ┌─────────┐             ┌─────────┐             ┌─────────┐             ┌─────────┐
   │ Upload  │────────────▶│  Image  │────────────▶│   GLB   │────────────▶│Remeshed │
   │ or Text │             │ (1024px)│             │(40K-1.5M│             │ (Target │
   │         │             │         │             │polygons)│             │polycount)│
   └─────────┘             └─────────┘             └─────────┘             └─────────┘
        │                       │                       │                       │
        │                       │                       │                       │
   ImageUpload             FLUX Dev               Hunyuan3D v3            Meshy v5
   PromptInput            (if text)               image-to-3d              remesh
```

### State Machine

```
idle ──▶ uploading ──▶ generating-image ──▶ generating-3d ──▶ optimizing ──▶ complete
  │                                              │                              │
  └──────────────────────────────────────────────┴──────────────────────────────┘
                                    (error → idle)
```

---

## File Structure

```
src/
├── lib/
│   ├── api/
│   │   └── fal-client.ts          # fal.ai SDK wrapper
│   │                               # - generateImage(prompt)
│   │                               # - generate3DModel(imageUrl)
│   │                               # - remeshModel(modelUrl, options)
│   │
│   ├── components/
│   │   ├── ImageUpload.svelte     # Drag & drop file upload
│   │   ├── ImagePreview.svelte    # Image display + actions
│   │   ├── PromptInput.svelte     # Text-to-image form
│   │   ├── ModelViewer.svelte     # Threlte 3D canvas
│   │   ├── ModelScene.svelte      # GLB loader component
│   │   ├── VRViewer.svelte        # WebXR Meta Quest viewer
│   │   └── ui/                    # shadcn-svelte components
│   │       ├── button/
│   │       ├── card/
│   │       ├── progress/
│   │       ├── tabs/
│   │       ├── slider/
│   │       ├── input/
│   │       └── textarea/
│   │
│   ├── stores/
│   │   └── pipeline.svelte.ts     # Central state (Svelte 5 runes)
│   │                               # - step, progress, logs
│   │                               # - sourceImageUrl, modelUrl
│   │                               # - optimizedModelUrl, error
│   │
│   └── utils/
│       └── cn.ts                  # Tailwind class merge utility
│
├── routes/
│   ├── +page.svelte               # Main UI (two-column layout)
│   ├── vr/
│   │   └── +page.svelte           # Full-screen VR viewer
│   └── api/
│       ├── generate/
│       │   └── +server.ts         # POST: text→image or validate upload
│       ├── generate-3d/
│       │   └── +server.ts         # POST: image→3D (Hunyuan3D)
│       ├── remesh/
│       │   └── +server.ts         # POST: mesh optimization
│       └── health/
│           └── +server.ts         # GET: health check
│
└── app.css                        # OKLCH theme + custom styles
```

---

## API Routes

| Endpoint           | Method | Input                               | Output                     | fal.ai Model    |
| ------------------ | ------ | ----------------------------------- | -------------------------- | --------------- |
| `/api/generate`    | POST   | `{type, prompt?, imageData?}`       | `{imageUrl}`               | flux/dev        |
| `/api/generate-3d` | POST   | `{imageUrl, lowPoly?}`              | `{modelUrl, thumbnailUrl}` | hunyuan3d-v3    |
| `/api/remesh`      | POST   | `{modelUrl, polycount?, topology?}` | `{modelUrl, fileSize}`     | meshy/v5/remesh |
| `/api/health`      | GET    | -                                   | `{status, services}`       | -               |

---

## Component Hierarchy

```
+page.svelte
├── Card (Control Panel)
│   ├── Tabs (Upload | Generate)
│   │   ├── ImageUpload
│   │   └── PromptInput
│   ├── ImagePreview
│   ├── Progress
│   ├── Slider (polycount)
│   └── Logs display
│
└── Card (3D Viewer)
    ├── ModelViewer (original)
    │   └── ModelScene
    └── ModelViewer (optimized, if available)
        └── ModelScene
```

---

## State Management

`pipeline.svelte.ts` uses Svelte 5 runes:

```typescript
// State
let step = $state<PipelineStep>('idle');
let progress = $state(0);
let logs = $state<string[]>([]);
let sourceImageUrl = $state<string | null>(null);
let modelUrl = $state<string | null>(null);
let optimizedModelUrl = $state<string | null>(null);
let error = $state<string | null>(null);

// Derived
const hasSourceImage = $derived(sourceImageUrl !== null);
const isProcessing = $derived(step !== 'idle' && step !== 'complete');

// Methods
function setStep(newStep) {
	step = newStep;
}
function setProgress(value) {
	progress = value;
}
function addLog(message) {
	logs = [...logs, message];
}
function reset() {
	/* reset all state */
}
```

---

## Technology Stack

| Layer    | Technology              | Purpose                |
| -------- | ----------------------- | ---------------------- |
| Frontend | Svelte 5 + SvelteKit    | Runes-based reactivity |
| UI       | shadcn-svelte + bits-ui | Accessible components  |
| 3D       | Threlte + Three.js      | WebGL rendering        |
| VR       | @threlte/xr             | WebXR for Meta Quest   |
| Styling  | Tailwind CSS v4         | OKLCH color system     |
| API      | @fal-ai/client          | AI model access        |
| Build    | Vite + Bun              | Fast bundling          |

---

## Security

- `FAL_KEY` stored in `.env` (server-side only)
- API routes validate input (MIME types, file size, polycount range)
- No secrets exposed to browser
- CORS handled by SvelteKit
