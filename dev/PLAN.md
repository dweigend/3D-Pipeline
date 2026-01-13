# 3D Pipeline: Project Plan

## Overview

**Project:** 3D Asset Pipeline v2
**Goal:** AI-powered 3D asset generation with edit, multi-view, and segmentation
**Stack:** TypeScript/SvelteKit + Bun + Biome + fal.ai

---

## Phases

### Phase 1: Foundation ✅

**Goal:** Basic pipeline with image upload and 3D generation

- [x] Project setup (Threlte, shadcn-svelte, OKLCH theme)
- [x] Image upload + FLUX text-to-image
- [x] Hunyuan3D v3 image-to-3D
- [x] Meshy v5 mesh optimization
- [x] GLB viewer + VR viewer

**Exit Criteria:** Working pipeline from image to optimized 3D model

---

### Phase 2: Enhanced Image Pipeline

**Goal:** GPT-Image 1.5 for better quality + edit functionality

- [x] `fal-client.ts`: `generateImageGPT()` function
- [x] `fal-client.ts`: `editImageGPT()` function
- [x] `/api/generate`: Switch to GPT-Image 1.5
- [x] `/api/edit-image`: New edit endpoint
- [x] Fix `output_format` casing (PNG → png)
- [ ] `ImageEditor.svelte`: Edit UI component
- [ ] `pipeline.svelte.ts`: Edit state + history

**Exit Criteria:** Images with white background, iterative editing works

---

### Phase 3: Multi-View Generation (v3)

**Goal:** 6 consistent views with T-Pose support for optimal 3D reconstruction

**Done (v1 - Basic):**
- [x] `fal-client.ts`: `generateMultiViews()` function (Flux LoRA)
- [x] `/api/multi-view`: Basic endpoint
- [x] `MultiViewPreview.svelte`: 4-view grid
- [x] `pipeline.svelte.ts`: `multiViewUrls` state

**TODO (v3 - Improved):**
- [ ] Switch to Qwen Multiple Angles (Default) + Nano Banana Pro (Fallback)
- [ ] `fal-client.ts`: `removeBackground()` (BiRefNet)
- [ ] `fal-client.ts`: `analyzeImage()` (LLaVA-Next)
- [ ] `fal-client.ts`: `regenerateView()` mit Model-Auswahl
- [ ] `/api/remove-background`: Background Removal endpoint
- [ ] `/api/analyze-image`: Bildanalyse endpoint
- [ ] `/api/regenerate-view`: Einzelnen View neu generieren
- [ ] 6 optimierte Winkel (0°, 45°, 90°, 180°, 270°, 315°) mit Elevation
- [ ] T-Pose Prompt-Suffix für Character Generation
- [ ] `MultiViewPreview.svelte`: 6-View Grid + Regenerate-Dropdown pro View
- [ ] `pipeline.svelte.ts`: `imageDescription`, `viewHistory` State

**Exit Criteria:** 6 konsistente Views, T-Pose, Regenerate-Option mit Model-Wahl

---

### Phase 4: 3D v2 + Segmentation

**Goal:** Multi-view 3D + part segmentation

- [ ] `/api/generate-3d`: Multi-view input support
- [ ] `fal-client.ts`: `segmentModel()` function
- [ ] `/api/segment`: Segmentation endpoint
- [ ] `SegmentViewer.svelte`: Part visualization
- [ ] `pipeline.svelte.ts`: `segmentedParts` state

**Exit Criteria:** Better 3D from multi-view, parts segmented

---

### Phase 5: Asset Database

**Goal:** Persist assets locally

- [ ] `asset-store.ts`: CRUD service
- [ ] `/api/assets`: REST endpoints
- [ ] `AssetBrowser.svelte`: Gallery UI
- [ ] `AssetCard.svelte`: Preview card

**Exit Criteria:** Assets saved and retrievable

---

### Phase 6: UI Overhaul

**Goal:** Clean 6-step workflow UI

- [ ] `WorkflowSteps.svelte`: Step navigation
- [ ] Step components (Image, Edit, Views, 3D, Optimize, Parts)
- [ ] `+page.svelte`: Layout refactoring

**Exit Criteria:** Clear, intuitive workflow

---

### Phase 7: Polish

**Goal:** Production-ready quality

- [ ] `prompts.ts`: Base prompts for 3D-friendly images
- [ ] `defaults.ts`: Default settings
- [ ] Error handling improvements
- [ ] Loading states optimization

**Exit Criteria:** Reliable, polished experience

---

## Backlog

Issues and improvements discovered during development.
**Don't fix immediately - collect here, prioritize later.**

- [ ] **Fix shadcn-svelte TS errors** - `bind:this` on const in Card, Tabs, etc.
- [ ] VR part selection (select parts in VR)
- [ ] Export individual parts as GLB
- [ ] History depth configuration

---

## Completed

### Phase 0: Setup ✅

- [x] Project initialized
- [x] Dev environment configured
- [x] CLAUDE.md created
- [x] Biome migration
- [x] Workflow docs created

---

## References

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture
- [PLAN_SKETCH.md](./PLAN_SKETCH.md) — API research + concepts
- [git-workflow.md](./git-workflow.md) — Git conventions

---

## Cost per Asset (v3)

| Step | Model | Price |
|------|-------|-------|
| Image Generation | GPT-Image 1.5 | $0.034 |
| Image Edit (opt.) | GPT-Image Edit | $0.034 |
| Background Removal | BiRefNet | ~$0.01 |
| Image Analysis | LLaVA-Next | ~$0.01 |
| Multi-View (6x) | Qwen Multiple Angles | ~$0.21 |
| BG Cleanup (6x) | BiRefNet | ~$0.06 |
| 3D Generation | Hunyuan3D + Views | $0.825 |
| Remeshing | Meshy v5 | $0.20 |
| Segmentation | Hunyuan-Part | $0.04 |
| **Total** | | **~$1.42** |

*Updated: 2026-01-13*
