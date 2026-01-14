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

### Phase 3: Multi-View Generation (v3) ✅

**Goal:** Multi-view support for optimal 3D reconstruction

**Done (v1 - Basic):**
- [x] `fal-client.ts`: `generateMultiViews()` function (Flux LoRA)
- [x] `/api/multi-view`: Basic endpoint
- [x] `MultiViewPreview.svelte`: 4-view grid
- [x] `pipeline.svelte.ts`: `multiViewUrls` state

**Done (v3 - Improved):**
- [x] Switch to Qwen Multiple Angles (Default) + Nano Banana Pro (Fallback)
- [x] `fal-client.ts`: `generateViewQwen()`, `generateViewNanoBanana()`
- [x] `fal-client.ts`: `generateMultiViewsV3()` - 3 views parallel
- [x] `fal-client.ts`: `regenerateView()` mit Model-Auswahl
- [x] `/api/regenerate-view`: Einzelnen View neu generieren
- [x] `/api/generate-3d`: Multi-View Input (back/left/right_image_url)
- [x] `MultiViewPreview.svelte`: Regenerate-Dropdown pro View
- [x] `pipeline.svelte.ts`: `selectedModel`, `updateView()` State

**Skipped (not needed for Hunyuan3D):**
- ~~BiRefNet~~ - GPT-Image liefert bereits weißen Hintergrund
- ~~LLaVA-Next~~ - Prompt Engineering statt Bildanalyse
- ~~6 Views~~ - Hunyuan3D akzeptiert max 4 (Front + Back + Left + Right)
- ~~T-Pose~~ - Optional, kann später hinzugefügt werden

**Exit Criteria:** ✅ Multi-View mit Qwen/Nano Banana, Regenerate pro View

---

### Phase 4: 3D Segmentation ✅

**Goal:** Part segmentation for 3D models

- [x] `/api/generate-3d`: Multi-view input support (done in Phase 3)
- [x] `fal-client.ts`: `segmentModel()` function (Hunyuan-Part API)
- [x] `/api/segment`: Segmentation endpoint
- [x] `SegmentViewer.svelte`: Part visualization with IoU scores
- [x] `pipeline.svelte.ts`: `segmentedParts` state
- [x] `WorkflowProgress.svelte`: "Parts" step added (5-step workflow)

**Exit Criteria:** ✅ 3D models can be segmented into parts

---

### Phase 5: Asset Database (Extended)

**Goal:** Complete asset management with sessions, templates, projects, and filtering

#### 5.1 Data Model & Storage
- [ ] `types/asset-types.ts`: TypeScript interfaces (Project, Session, Template, GeneratedFile)
- [ ] `services/asset-store.ts`: CRUD service with file-based JSON storage
- [ ] `/api/sessions`: Session CRUD endpoints
- [ ] `/api/projects`: Project CRUD endpoints
- [ ] `/api/templates`: Reference Template endpoints
- [ ] File structure in `static/data/`

#### 5.2 Generation Sessions
- [ ] `GenerationSession` interface: Speichert kompletten Durchlauf
- [ ] Alle Generierungen werden gespeichert (nichts gelöscht)
- [ ] `finals` Objekt zeigt nur finale Versionen
- [ ] Auto-Save während Pipeline-Durchlauf
- [ ] `pipeline.svelte.ts`: `currentSessionId` state

#### 5.3 Reference Templates
- [ ] `ReferenceTemplate` interface: Bild + Prompt für Konsistenz
- [ ] `TemplateManager.svelte`: Templates verwalten
- [ ] `TemplateSelector.svelte`: Template beim Start auswählen
- [ ] Integration in `/api/generate`: Template-Bild als Referenz
- [ ] GPT-Image Edit mit Referenz-Bildern

#### 5.4 Projects & Organization
- [ ] `Project` interface: Gruppiert Sessions
- [ ] `ProjectSelector.svelte`: Projekt-Auswahl
- [ ] Session-zu-Projekt Zuordnung

#### 5.5 Filter & Labels
- [ ] `FilterBar.svelte`: Filter nach Labels, Status, Projekt, Datum
- [ ] Label-System: User-definierte Tags pro Session
- [ ] Search-Index in `sessions/index.json`

#### 5.6 Asset Browser UI
- [ ] `AssetBrowser.svelte`: Haupt-Gallery mit Grid
- [ ] `AssetCard.svelte`: Session-Vorschau (finale Version)
- [ ] `AssetDetail.svelte`: Detail-Ansicht mit allen Versionen/History
- [ ] `AssetGrid.svelte`: Responsive Grid-Layout

**Exit Criteria:**
- Sessions mit kompletter History werden gespeichert
- Templates ermöglichen konsistente Generierungen
- Filter/Labels/Projekte funktionieren
- Nur finale Versionen in der Übersicht sichtbar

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
| Image Generation | GPT-Image 1.5 | ~$0.03 |
| Image Edit (opt.) | GPT-Image Edit | ~$0.03 |
| Multi-View (3x) | Qwen Multiple Angles | ~$0.10 |
| 3D Generation | Hunyuan3D + Views | ~$0.82 |
| Remeshing | Meshy v5 | ~$0.20 |
| **Total** | | **~$1.15** |

*Updated: 2026-01-13*
