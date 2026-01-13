# Architecture

Systemarchitektur für die 3D Asset Pipeline v2.

---

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         BROWSER                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              Svelte 5 + Threlte + WebXR                   │  │
│  │                                                           │  │
│  │  +page.svelte ──▶ Workflow Steps ──▶ Stores ──▶ API      │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────┬───────────────────────────────┘
                                  │ fetch()
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SVELTEKIT SERVER                              │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                   API Routes (+server.ts)                 │  │
│  │                                                           │  │
│  │  /api/generate ──▶ /api/edit-image ──▶ /api/multi-view   │  │
│  │        │                                    │              │  │
│  │        ▼                                    ▼              │  │
│  │  /api/generate-3d ──▶ /api/remesh ──▶ /api/segment       │  │
│  │        │                                    │              │  │
│  │        └────────────▶ /api/assets ◀─────────┘              │  │
│  │                                                           │  │
│  │                    FAL_KEY (private)                      │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────┬───────────────────────────────┘
                                  │ @fal-ai/client
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                       fal.ai CLOUD                               │
│                                                                  │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐ │
│  │ GPT-Image  │  │   Qwen     │  │ Hunyuan3D  │  │  Meshy v5  │ │
│  │    1.5     │  │  Rotation  │  │    v3      │  │  (Remesh)  │ │
│  └────────────┘  └────────────┘  └────────────┘  └────────────┘ │
│                                                                  │
│  ┌────────────┐                                                  │
│  │ Hunyuan-   │                                                  │
│  │   Part     │                                                  │
│  └────────────┘                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow (v2)

### Pipeline Steps

```
1. INPUT           2. EDIT (opt)      3. MULTI-VIEW       4. 3D MODEL
   ┌─────────┐        ┌─────────┐        ┌─────────┐        ┌─────────┐
   │ Upload  │───────▶│  Edit   │───────▶│ 4 Views │───────▶│   GLB   │
   │ or Text │        │ (iter.) │        │ F/L/R/B │        │  (PBR)  │
   └─────────┘        └─────────┘        └─────────┘        └─────────┘
        │                  │                  │                  │
   GPT-Image 1.5     GPT-Image Edit      Qwen Rotation     Hunyuan3D v3
   $0.034            $0.034/iter         $0.105 (3x)        $0.825


5. OPTIMIZED       6. PARTS           7. STORAGE
   ┌─────────┐        ┌─────────┐        ┌─────────┐
   │ Remeshed│───────▶│Segmented│───────▶│  Asset  │
   │ (100K)  │        │  Parts  │        │   DB    │
   └─────────┘        └─────────┘        └─────────┘
        │                  │                  │
   Meshy v5           Hunyuan-Part       Local FS
   $0.20              $0.04              (JSON)
```

### State Machine

```
idle
 │
 ├──▶ uploading ──▶ generating-image ──┐
 │                                      │
 │                                      ▼
 │                              editing-image (loop)
 │                                      │
 │                                      ▼
 │                              generating-views
 │                                      │
 │                                      ▼
 │                              generating-3d
 │                                      │
 │                                      ▼
 │                              optimizing
 │                                      │
 │                                      ▼
 │                              segmenting
 │                                      │
 │                                      ▼
 └──────────────────────────────▶ complete
                                      │
                               (save to asset db)
```

---

## File Structure (v2)

```
src/
├── lib/
│   ├── api/
│   │   └── fal-client.ts              # fal.ai SDK wrapper
│   │                                   # - generateImageGPT(prompt)
│   │                                   # - editImageGPT(imageUrl, prompt)
│   │                                   # - rotateImage(imageUrl, degrees)
│   │                                   # - generateMultiViews(imageUrl)
│   │                                   # - generate3DModel(imageUrls)
│   │                                   # - remeshModel(modelUrl, options)
│   │                                   # - segmentModel(modelUrl)
│   │
│   ├── components/
│   │   ├── ImageUpload.svelte         # Drag & drop file upload
│   │   ├── ImagePreview.svelte        # Image display + actions
│   │   ├── ImageEditor.svelte         # [NEW] Edit-UI mit Prompt
│   │   ├── PromptInput.svelte         # Text-to-image form
│   │   ├── MultiViewPreview.svelte    # [NEW] 4-View Grid
│   │   ├── ModelViewer.svelte         # Threlte 3D canvas
│   │   ├── ModelScene.svelte          # GLB loader component
│   │   ├── SegmentViewer.svelte       # [NEW] Part visualization
│   │   ├── VRViewer.svelte            # WebXR Meta Quest viewer
│   │   ├── AssetBrowser.svelte        # [NEW] Asset gallery
│   │   ├── AssetCard.svelte           # [NEW] Asset preview card
│   │   ├── workflow/                  # [NEW] Workflow components
│   │   │   ├── WorkflowSteps.svelte   # Step navigation
│   │   │   ├── StepImage.svelte       # Upload/Generate
│   │   │   ├── StepEdit.svelte        # Image editing
│   │   │   ├── StepViews.svelte       # Multi-view gen
│   │   │   ├── Step3D.svelte          # 3D generation
│   │   │   ├── StepOptimize.svelte    # Mesh optimization
│   │   │   └── StepParts.svelte       # Segmentation
│   │   └── ui/                        # shadcn-svelte components
│   │       ├── button/
│   │       ├── card/
│   │       ├── progress/
│   │       ├── tabs/
│   │       ├── slider/
│   │       ├── stepper/               # [NEW]
│   │       ├── dialog/                # [NEW]
│   │       ├── dropdown-menu/         # [NEW]
│   │       └── tooltip/               # [NEW]
│   │
│   ├── services/
│   │   └── asset-store.ts             # [NEW] Asset CRUD service
│   │
│   ├── config/
│   │   ├── prompts.ts                 # [NEW] Base prompts
│   │   └── defaults.ts                # [NEW] Default settings
│   │
│   ├── stores/
│   │   └── pipeline.svelte.ts         # Central state (Svelte 5 runes)
│   │                                   # + multiViewUrls
│   │                                   # + segmentedParts
│   │                                   # + currentAssetId
│   │
│   └── utils/
│       └── cn.ts                      # Tailwind class merge utility
│
├── routes/
│   ├── +page.svelte                   # Main UI (workflow layout)
│   ├── vr/+page.svelte                # VR viewer
│   └── api/
│       ├── generate/+server.ts        # Image gen (GPT-Image 1.5)
│       ├── edit-image/+server.ts      # [NEW] Image edit
│       ├── multi-view/+server.ts      # [NEW] 4-view generation
│       ├── generate-3d/+server.ts     # 3D gen (Hunyuan3D v3)
│       ├── remesh/+server.ts          # Mesh optimization
│       ├── segment/+server.ts         # [NEW] Part segmentation
│       ├── assets/+server.ts          # [NEW] Asset CRUD
│       ├── assets/[id]/+server.ts     # [NEW] Single asset ops
│       └── health/+server.ts          # Health check
│
├── static/
│   └── assets/                        # [NEW] Asset storage
│       ├── index.json                 # Asset index
│       └── {asset-id}/                # Per-asset folder
│           ├── metadata.json
│           ├── images/
│           ├── models/
│           └── history/
│
└── app.css                            # OKLCH theme + custom styles
```

---

## API Routes (v2)

| Endpoint | Method | Input | Output | fal.ai Model |
|----------|--------|-------|--------|--------------|
| `/api/generate` | POST | `{prompt}` | `{imageUrl}` | gpt-image-1.5 |
| `/api/edit-image` | POST | `{imageUrl, prompt}` | `{imageUrl}` | gpt-image-1.5/edit |
| `/api/multi-view` | POST | `{imageUrl}` | `{front, left, right, back}` | qwen-rotation |
| `/api/generate-3d` | POST | `{views: {front, left?, right?, back?}}` | `{modelUrl, thumbnail}` | hunyuan3d-v3 |
| `/api/remesh` | POST | `{modelUrl, polycount?, topology?}` | `{modelUrl, fileSize}` | meshy/v5/remesh |
| `/api/segment` | POST | `{modelUrl}` | `{parts: [...], bestMaskIndex}` | hunyuan-part |
| `/api/assets` | GET/POST | - / `{metadata}` | `{assets}` / `{id}` | - |
| `/api/assets/[id]` | GET/PUT/DELETE | - / `{metadata}` | `{asset}` | - |
| `/api/health` | GET | - | `{status, services}` | - |

---

## Component Hierarchy (v2)

```
+page.svelte
├── Header (Asset Name + Status)
├── WorkflowSteps (horizontal navigation)
│   ├── Step 1: Image
│   ├── Step 2: Edit
│   ├── Step 3: Views
│   ├── Step 4: 3D
│   ├── Step 5: Optimize
│   └── Step 6: Parts
│
├── Main Layout (two columns)
│   ├── Control Panel (left, context-aware)
│   │   ├── StepImage
│   │   │   ├── Tabs (Upload | Generate)
│   │   │   │   ├── ImageUpload
│   │   │   │   └── PromptInput
│   │   │   └── ImagePreview
│   │   ├── StepEdit
│   │   │   └── ImageEditor
│   │   ├── StepViews
│   │   │   └── MultiViewPreview
│   │   ├── Step3D
│   │   │   └── ModelViewer
│   │   ├── StepOptimize
│   │   │   ├── Slider (polycount)
│   │   │   └── ModelViewer (comparison)
│   │   └── StepParts
│   │       └── SegmentViewer
│   │
│   └── Preview Panel (right)
│       └── (dynamic: Image | Views | 3D Model | Parts)
│
└── Footer (Logs + Progress)
```

---

## State Management (v2)

`pipeline.svelte.ts` mit Svelte 5 Runes:

```typescript
// Types
type PipelineStep =
  | 'idle'
  | 'uploading'
  | 'generating-image'
  | 'editing-image'      // NEW
  | 'generating-views'   // NEW
  | 'generating-3d'
  | 'optimizing'
  | 'segmenting'         // NEW
  | 'complete';

interface MultiViewUrls {
  front: string;
  left: string;
  right: string;
  back: string;
}

interface SegmentedPart {
  url: string;
  maskIndex: number;
  iouScore: number;
}

// State
let step = $state<PipelineStep>('idle');
let progress = $state(0);
let logs = $state<string[]>([]);
let sourceImageUrl = $state<string | null>(null);
let editedImageUrl = $state<string | null>(null);       // NEW
let multiViewUrls = $state<MultiViewUrls | null>(null); // NEW
let modelUrl = $state<string | null>(null);
let optimizedModelUrl = $state<string | null>(null);
let segmentedParts = $state<SegmentedPart[]>([]);       // NEW
let currentAssetId = $state<string | null>(null);       // NEW
let error = $state<string | null>(null);

// Derived
const hasSourceImage = $derived(sourceImageUrl !== null);
const hasMultiViews = $derived(multiViewUrls !== null);
const isProcessing = $derived(step !== 'idle' && step !== 'complete');
const canGenerateViews = $derived(hasSourceImage && !isProcessing);
const canGenerate3D = $derived(hasMultiViews && !isProcessing);
```

---

## Asset Storage Schema

```typescript
// static/assets/{asset-id}/metadata.json
interface AssetMetadata {
  id: string;
  createdAt: string;
  updatedAt: string;
  name: string;

  prompts: {
    generation?: string;
    edits?: string[];
    style?: string;
  };

  settings: {
    imageQuality: 'low' | 'medium' | 'high';
    polycount: number;
    topology: 'triangle' | 'quad';
  };

  files: {
    original: string;
    edited?: string;
    views: {
      front?: string;
      left?: string;
      right?: string;
      back?: string;
    };
    model: {
      raw?: string;
      optimized?: string;
    };
    parts: string[];
  };

  history: {
    timestamp: string;
    action: string;
    file: string;
  }[];
}
```

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | Svelte 5 + SvelteKit | Runes-based reactivity |
| UI | shadcn-svelte + bits-ui | Accessible components |
| 3D | Threlte + Three.js | WebGL rendering |
| VR | @threlte/xr | WebXR for Meta Quest |
| Styling | Tailwind CSS v4 | OKLCH color system |
| API | @fal-ai/client | AI model access |
| Storage | Local Filesystem | JSON + binary assets |
| Build | Vite + Bun | Fast bundling |

---

## Security

- `FAL_KEY` stored in `.env` (server-side only)
- API routes validate input (MIME types, file size, polycount range)
- No secrets exposed to browser
- CORS handled by SvelteKit
- Asset IDs generated with crypto.randomUUID()
