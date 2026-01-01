# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun dev          # Dev server (localhost:5173)
bun build        # Production build
bun check        # TypeScript check
bun lint         # Prettier + ESLint check
bun format       # Auto-format code
bun test         # Run tests once
bun test:unit    # Run tests in watch mode
```

## Project Overview

AI-powered 3D asset pipeline using fal.ai APIs. Generates 3D models from images/text, optimizes meshes, and displays in WebXR for Meta Quest VR.

**Pipeline**: Image Upload/Generation → 3D Generation (Hunyuan3D) → Mesh Optimization (Meshy) → GLB Output → VR Viewer

## Architecture

```
src/lib/api/fal-client.ts    → fal.ai SDK wrapper (generateImage, generate3DModel, remeshModel)
src/lib/components/          → ImageUpload, ImagePreview, PromptInput, ModelViewer, VRViewer
src/lib/stores/pipeline.svelte.ts → Central state (Svelte 5 runes)
src/routes/api/              → Server routes (FAL_KEY protected)
src/routes/+page.svelte      → Main UI (two-column layout)
src/routes/vr/+page.svelte   → Full-screen VR viewer
app.css                      → OKLCH theme + custom styles
```

**Key Pattern**: Browser → SvelteKit API Routes → fal.ai Cloud (FAL_KEY never exposed to client)

## Code Rules

- **shadcn-svelte first** for all UI (`bunx shadcn-svelte@latest add <component>`)
- **bits-ui** only for components shadcn doesn't provide
- **All styling in app.css** via CSS variables and data-attributes (no inline Tailwind)
- **Svelte 5 runes**: `$props()`, `$state()`, `$derived()`, `$effect()`
- **Early returns**, single responsibility, max 20 lines per function
- **Language**: EN for code, comments, docs

## fal.ai Models

| Model           | Use               | Endpoint                          |
| --------------- | ----------------- | --------------------------------- |
| flux/dev        | Text → Image      | `fal-ai/flux/dev`                 |
| hunyuan3d-v3    | Image → 3D        | `fal-ai/hunyuan3d-v3/image-to-3d` |
| meshy/v5/remesh | Mesh optimization | `fal-ai/meshy/v5/remesh`          |

## API Routes

| Route              | Method | Purpose                      |
| ------------------ | ------ | ---------------------------- |
| `/api/generate`    | POST   | Image gen or validate upload |
| `/api/generate-3d` | POST   | Hunyuan3D image-to-3D        |
| `/api/remesh`      | POST   | Meshy v5 mesh optimization   |
| `/api/health`      | GET    | Health check                 |

## Documentation

- `dev/ARCHITECTURE.md` — System architecture, data flow, component hierarchy
- `dev/PLAN.md` — Project plan, status, fal.ai models
- `dev/WORKFLOW.md` — Development workflow
- `dev/CODING_GUIDELINES.md` — Code style guide
