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

**Pipeline**: Image Generation → 3D Generation (Hunyuan3D) → Mesh Optimization → Segmentation → GLB Output

## Architecture

```
src/lib/api/         → fal.ai client wrappers (server-side FAL_KEY)
src/lib/components/  → Svelte components (Threlte 3D viewers)
src/lib/stores/      → State management (.svelte.ts with runes)
src/routes/api/      → Server routes (protect API keys)
app.css              → All styling (OKLCH theme, data-attributes)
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

| Model            | Use               | Endpoint                          |
| ---------------- | ----------------- | --------------------------------- |
| hunyuan3d-v3     | Image → 3D        | `fal-ai/hunyuan3d-v3/image-to-3d` |
| flux-2-dev       | Text → Image      | `fal-ai/flux-2-dev`               |
| meshy/v5/remesh  | Mesh optimization | `fal-ai/meshy/v5/remesh`          |
| sam-3/3d-objects | 3D segmentation   | `fal-ai/sam-3/3d-objects`         |
