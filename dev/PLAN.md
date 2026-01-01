# 3D Pipeline Plan: KI-gestützte Asset-Optimierung

## Current Status

| Phase                     | Status | Description                  |
| ------------------------- | ------ | ---------------------------- |
| **Phase 1: Image**        | Done   | Upload + FLUX text-to-image  |
| **Phase 2: 3D**           | Done   | Hunyuan3D v3 image-to-3D     |
| **Phase 3: Optimization** | Done   | Meshy v5 remeshing           |
| **Phase 4: Display**      | Done   | Threlte viewer + WebXR VR    |
| **Phase 5: Segmentation** | TODO   | SAM 3D (not yet implemented) |

---

## Pipeline-Flowchart

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           3D ASSET PIPELINE                                      │
└─────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────────────┐
│  PHASE 1: IMAGE GENERATION                                          [DONE]      │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌─────────────────┐                        ┌─────────────────┐                │
│   │   User Input    │───────────────────────▶│   Flux 2 Dev    │                │
│   │  (Text/Upload)  │                        │   (Generate)    │                │
│   │                 │                        │   $0.025/img    │                │
│   └─────────────────┘                        └────────┬────────┘                │
│                                                       │                         │
│                                                       ▼                         │
│                                              ┌─────────────────┐                │
│                                              │  Reference Image │               │
│                                              │   (PNG, 1024px)  │               │
│                                              └────────┬────────┘                │
└───────────────────────────────────────────────────────┼─────────────────────────┘
                                                        │
                                                        ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│  PHASE 2: 3D GENERATION                                             [DONE]      │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌─────────────────┐                                                           │
│   │   Hunyuan3D-v3  │  * BEST QUALITY                                           │
│   │   Image-to-3D   │  * $0.375/gen                                             │
│   │                 │  * 30-120 sec                                             │
│   └────────┬────────┘                                                           │
│            │                                                                     │
│            ▼                                                                     │
│   ┌─────────────────┐                                                           │
│   │   Raw 3D Mesh   │                                                           │
│   │  (GLB, 40K-1.5M │                                                           │
│   │   polygons)     │                                                           │
│   └────────┬────────┘                                                           │
└────────────┼────────────────────────────────────────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│  PHASE 3: MESH OPTIMIZATION                                         [DONE]      │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌─────────────────┐                                                           │
│   │  Meshy v5       │  * Topology optimization (quad/triangle)                  │
│   │  Remesh         │  * Polygon reduction (100-300K target)                    │
│   │  $0.20/gen      │  * Feature preservation                                   │
│   │  3-5 min        │  * Multi-format output (GLB, FBX, OBJ, USDZ)              │
│   └────────┬────────┘                                                           │
│            │                                                                     │
│            ▼                                                                     │
│   ┌─────────────────┐                                                           │
│   │ Optimized Mesh  │                                                           │
│   │ (Target poly)   │                                                           │
│   └────────┬────────┘                                                           │
└────────────┼────────────────────────────────────────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│  PHASE 4: OUTPUT & DISPLAY                                          [DONE]      │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌─────────────────┐     ┌─────────────────┐                                   │
│   │   GLB (Web)     │     │   WebXR (Meta   │                                   │
│   │   Threlte       │     │   Quest VR)     │                                   │
│   └─────────────────┘     └─────────────────┘                                   │
│                                                                                  │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │                         SVELTE 5 UI                                      │   │
│   │   ┌─────────────────┐     ┌─────────────────┐                           │   │
│   │   │  Threlte + XR   │     │  shadcn-svelte  │                           │   │
│   │   │   (3D Viewer)   │     │  (UI Components)│                           │   │
│   │   └─────────────────┘     └─────────────────┘                           │   │
│   └─────────────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

## fal.ai Models (In Use)

| Model               | Function         | Endpoint                          | Price  |
| ------------------- | ---------------- | --------------------------------- | ------ |
| **flux/dev**        | Text → Image     | `fal-ai/flux/dev`                 | $0.025 |
| **hunyuan3d-v3**    | Image → 3D       | `fal-ai/hunyuan3d-v3/image-to-3d` | $0.375 |
| **meshy/v5/remesh** | Mesh → Optimized | `fal-ai/meshy/v5/remesh`          | $0.20  |

### Future (Not Implemented)

| Model            | Function           | Price |
| ---------------- | ------------------ | ----- |
| sam-3/3d-objects | 3D Segmentation    | $0.02 |
| sam-3/3d-body    | Human Segmentation | $0.02 |

---

## Current File Structure

```
src/
├── lib/
│   ├── api/
│   │   └── fal-client.ts           # fal.ai SDK wrapper
│   ├── components/
│   │   ├── ImageUpload.svelte      # Drag & drop upload
│   │   ├── ImagePreview.svelte     # Image display + actions
│   │   ├── PromptInput.svelte      # Text-to-image form
│   │   ├── ModelViewer.svelte      # Threlte 3D canvas
│   │   ├── ModelScene.svelte       # GLB loader
│   │   ├── VRViewer.svelte         # WebXR for Meta Quest
│   │   └── ui/                     # shadcn-svelte components
│   ├── stores/
│   │   └── pipeline.svelte.ts      # Central state (runes)
│   └── utils/
│       └── cn.ts                   # Tailwind utility
├── routes/
│   ├── +page.svelte                # Main UI
│   ├── vr/+page.svelte             # VR viewer
│   └── api/
│       ├── generate/+server.ts     # Image gen/upload
│       ├── generate-3d/+server.ts  # Hunyuan3D
│       ├── remesh/+server.ts       # Meshy v5
│       └── health/+server.ts       # Health check
├── app.css                         # OKLCH theme
└── app.html
```

---

## Cost per Asset (Current)

| Step             | Model        | Price            |
| ---------------- | ------------ | ---------------- |
| Image Generation | Flux Dev     | $0.025           |
| 3D Generation    | Hunyuan3D-v3 | $0.375           |
| Remeshing        | Meshy v5     | $0.20            |
| **Total**        |              | **~$0.60/Asset** |

---

## TODO: Session 5 - Segmentation

| Task               | Files                                     | Test              |
| ------------------ | ----------------------------------------- | ----------------- |
| SAM 3D Objects API | `src/routes/api/segment/+server.ts`       | Objects segmented |
| Segment Viewer     | `src/lib/components/SegmentViewer.svelte` | Parts colored     |
| Part Export        | UI for individual part download           | Parts as GLB      |

---

## Tech Stack

| Layer     | Technology              |
| --------- | ----------------------- |
| Frontend  | Svelte 5 + SvelteKit    |
| UI        | shadcn-svelte + bits-ui |
| 3D Viewer | Threlte + Three.js      |
| VR        | @threlte/xr (WebXR)     |
| Styling   | Tailwind CSS v4 (OKLCH) |
| API       | @fal-ai/client          |
| Build     | Vite + Bun              |
