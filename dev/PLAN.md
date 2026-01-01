# 3D Pipeline Plan: KI-gestützte Asset-Optimierung

## Übersicht

Eine End-to-End Pipeline für KI-generierte 3D-Assets mit Svelte 5, Bun und fal.ai.

---

## Pipeline-Flowchart

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           3D ASSET PIPELINE                                      │
└─────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────────────┐
│  PHASE 1: IMAGE GENERATION                                                       │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐           │
│   │   User Input    │     │  Nano Banana    │     │    Flux 2 Dev   │           │
│   │  (Text/Sketch)  │────▶│   Pro (Edit)    │────▶│   (Generate)    │           │
│   │                 │     │   $0.02/img     │     │   $0.025/img    │           │
│   └─────────────────┘     └─────────────────┘     └────────┬────────┘           │
│                                    │                        │                    │
│                                    │     ┌──────────────────┘                    │
│                                    ▼     ▼                                       │
│                           ┌─────────────────┐                                    │
│                           │  Reference Image │                                   │
│                           │   (PNG, 1024px)  │                                   │
│                           └────────┬────────┘                                    │
└────────────────────────────────────┼─────────────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│  PHASE 2: 3D GENERATION                                                          │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐           │
│   │   Hunyuan3D-v3  │     │  Hyper3D Rodin  │     │    TripoSR      │           │
│   │   Image-to-3D   │     │       v2        │     │  (Alternative)  │           │
│   │                 │     │                 │     │                 │           │
│   │  * BEST QUALITY │     │  * 2x FASTER    │     │  * CHEAPEST     │           │
│   │    $0.375/gen   │     │    $0.40/gen    │     │   $0.10/gen     │           │
│   │   30-120 sec    │     │   15-40 sec     │     │   5-15 sec      │           │
│   └────────┬────────┘     └────────┬────────┘     └────────┬────────┘           │
│            │                       │                        │                    │
│            └───────────────────────┼────────────────────────┘                    │
│                                    ▼                                             │
│                           ┌─────────────────┐                                    │
│                           │   Raw 3D Mesh   │                                    │
│                           │  (GLB, 40K-1.5M │                                    │
│                           │   polygons)     │                                    │
│                           └────────┬────────┘                                    │
└────────────────────────────────────┼─────────────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│  PHASE 3: MESH OPTIMIZATION (fal.ai)                                             │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │                        fal.ai REMESHING                                  │   │
│   │   ┌─────────────────┐                                                    │   │
│   │   │  Meshy v5       │  * Topology optimization (quad/triangle)           │   │
│   │   │  Remesh         │  * Polygon reduction (100-300K target)             │   │
│   │   │  $0.20/gen      │  * Feature preservation                            │   │
│   │   │  3-5 min        │  * Multi-format output (GLB, FBX, OBJ, USDZ)       │   │
│   │   └────────┬────────┘                                                    │   │
│   └────────────┼────────────────────────────────────────────────────────────────┘│
│                │                                                                  │
│                ▼                                                                  │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │                    SAM 3D SEGMENTATION                                   │   │
│   │                                                                          │   │
│   │   ┌───────────────┐   ┌───────────────┐                                 │   │
│   │   │ SAM 3D Objects│   │ SAM 3D Body   │                                 │   │
│   │   │   $0.02/gen   │   │   $0.02/gen   │                                 │   │
│   │   │               │   │               │                                 │   │
│   │   │ * Object Parts│   │ * SMPL Model  │                                 │   │
│   │   │ * Mesh Split  │   │ * Body Parts  │                                 │   │
│   │   │ * GLB Export  │   │ * Skeleton    │                                 │   │
│   │   └───────────────┘   └───────────────┘                                 │   │
│   └─────────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────┼─────────────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│  PHASE 4: OUTPUT & DISPLAY                                                       │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐           │
│   │   GLB (Web)     │     │   FBX (Unity/   │     │   WebXR (Meta   │           │
│   │   + Draco       │     │   Unreal)       │     │   Quest VR)     │           │
│   │   compression   │     │                 │     │                 │           │
│   └────────┬────────┘     └────────┬────────┘     └────────┬────────┘           │
│            │                       │                        │                    │
│            └───────────────────────┼────────────────────────┘                    │
│                                    ▼                                             │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │                         SVELTE 5 UI                                      │   │
│   │                                                                          │   │
│   │   ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐   │   │
│   │   │  Threlte + XR   │     │  shadcn-svelte  │     │    bits-ui      │   │   │
│   │   │   (3D Viewer)   │     │  (UI Components)│     │  (Primitives)   │   │   │
│   │   │                 │     │                 │     │                 │   │   │
│   │   │ * GLTF loading  │     │ * Cards, Tabs   │     │ * Dialogs       │   │   │
│   │   │ * Orbit controls│     │ * Progress bars │     │ * Dropdowns     │   │   │
│   │   │ * VR/AR support │     │ * Buttons       │     │ * Sliders       │   │   │
│   │   │ * Hand tracking │     │ * Theme system  │     │ * Accessibility │   │   │
│   │   └─────────────────┘     └─────────────────┘     └─────────────────┘   │   │
│   │                                                                          │   │
│   └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

## fal.ai Models

### Core Models

| Modell                   | Funktion          | Preis  | Zeit    | Qualität |
| ------------------------ | ----------------- | ------ | ------- | -------- |
| **hunyuan3d-v3**         | Image -> 3D       | $0.375 | 30-120s | Best     |
| **hyper3d/rodin/v2**     | Image -> 3D       | $0.40  | 15-40s  | Fast     |
| **meshy/v5/remesh**      | Mesh -> Optimized | $0.20  | 3-5min  | Topology |
| **nano-banana-pro/edit** | Image Editing     | $0.02  | ~5s     | Quick    |
| **flux-2-dev**           | Text -> Image     | $0.025 | ~10s    | High     |

### Segmentation Models

| Modell               | Funktion           | Preis | Anmerkung      |
| -------------------- | ------------------ | ----- | -------------- |
| **sam-3/3d-objects** | Mesh Segmentierung | $0.02 | Object Parts   |
| **sam-3/3d-body**    | Human Segmentation | $0.02 | SMPL skeleton  |
| **sam-3/image**      | 2D Segmentierung   | $0.01 | Pre-processing |

---

## Tech Stack

| Layer          | Technologie             | Begründung         |
| -------------- | ----------------------- | ------------------ |
| **Frontend**   | Svelte 5 + SvelteKit    | Runes für State    |
| **UI**         | shadcn-svelte + bits-ui | Modern, accessible |
| **3D Viewer**  | Threlte + @threlte/xr   | VR Support         |
| **API Client** | @fal-ai/client          | Official SDK       |
| **Backend**    | SvelteKit API Routes    | API key protection |
| **VR/AR**      | WebXR via Threlte       | Meta Quest         |

---

## API-Architektur (100% fal.ai)

```
┌─────────────────────────────────────────────────────────────┐
│                      BROWSER (Client)                        │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Svelte 5 + Threlte + XR                 │    │
│  └─────────────────────────────────────────────────────┘    │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                  SVELTEKIT API ROUTES                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ /api/image   │  │ /api/3d      │  │ /api/segment │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                    (FAL_KEY hidden)                          │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                      fal.ai CLOUD                            │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐             │
│  │ Flux 2 Dev │  │ Hunyuan3D  │  │  SAM 3D    │             │
│  │ Nano Banana│  │ Rodin v2   │  │  Meshy     │             │
│  └────────────┘  └────────────┘  └────────────┘             │
└─────────────────────────────────────────────────────────────┘
```

---

## Entscheidungen

| Frage         | Entscheidung                          |
| ------------- | ------------------------------------- |
| Backend       | 100% fal.ai API - kein Python Backend |
| VR/AR         | Meta Quest via WebXR (Threlte XR)     |
| Segmentierung | SAM 3D (fal.ai) - $0.02/gen           |
| Batch         | Einzeln (später erweiterbar)          |

---

## Files to Create

```
src/
├── lib/
│   ├── components/
│   │   ├── ModelViewer.svelte      # Threlte 3D Viewer
│   │   ├── VRViewer.svelte         # Threlte XR für Meta Quest
│   │   ├── PipelineStepper.svelte  # Progress UI
│   │   ├── ImageUploader.svelte    # Drag & Drop
│   │   ├── ParameterPanel.svelte   # Sliders für Optionen
│   │   ├── CompareViewer.svelte    # Before/After
│   │   ├── SegmentViewer.svelte    # Parts farbig anzeigen
│   │   └── ExportPanel.svelte      # GLB/FBX Download
│   ├── stores/
│   │   └── pipeline.svelte.ts      # Rune-based State
│   └── api/
│       └── fal-client.ts           # fal.ai Wrapper
├── routes/
│   ├── +page.svelte                # Main UI
│   ├── vr/+page.svelte             # VR-optimierte Ansicht
│   └── api/
│       ├── generate-image/+server.ts
│       ├── edit-image/+server.ts
│       ├── generate-3d/+server.ts
│       ├── remesh/+server.ts
│       └── segment/+server.ts      # SAM 3D
├── app.css                         # OKLCH Theme
└── .env                            # FAL_KEY
```

---

## Kosten pro Asset

| Schritt          | Modell          | Preis            |
| ---------------- | --------------- | ---------------- |
| Image Generation | Flux 2 Dev      | $0.025           |
| Image Edit       | Nano Banana Pro | $0.02            |
| 3D Generation    | Hunyuan3D-v3    | $0.375           |
| Remeshing        | Meshy v5        | $0.20            |
| Segmentation     | SAM 3D          | $0.02            |
| **Total**        |                 | **~$0.64/Asset** |
