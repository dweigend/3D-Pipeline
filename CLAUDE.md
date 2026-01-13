# 3D Asset Pipeline

AI-powered 3D asset pipeline using fal.ai APIs. Generates 3D models from images/text, optimizes meshes, and displays in WebXR for Meta Quest VR.

## Commands

```bash
bun dev          # Dev server (localhost:5173)
bun build        # Production build
bun check        # TypeScript check
bun lint         # Biome lint check
bun format       # Biome format + fix
bun test         # Run tests once
```

## Browser Testing

**Standard:** Test UI changes with Chrome Extension (claude-in-chrome MCP)

```
1. bun dev                           # Start server
2. tabs_context_mcp + navigate       # Open localhost:5173
3. Test user flows (click, input)    # Visual verification
4. read_console_messages             # Check for errors
```

## Pipeline

```
Image Upload/Generation → 3D Generation (Hunyuan3D) → Mesh Optimization (Meshy) → GLB Output → VR Viewer
```

## Architecture

```
src/lib/api/fal-client.ts         → fal.ai SDK wrapper
src/lib/components/               → UI components (shadcn-svelte)
src/lib/stores/pipeline.svelte.ts → Central state (Svelte 5 runes)
src/routes/api/                   → Server routes (FAL_KEY protected)
src/routes/+page.svelte           → Main UI
src/routes/vr/+page.svelte        → VR viewer
app.css                           → OKLCH theme + custom styles
```

**Key Pattern**: Browser → SvelteKit API Routes → fal.ai Cloud (FAL_KEY never exposed)

## Code Rules

- **shadcn-svelte first** for UI (`bunx shadcn-svelte@latest add <component>`)
- **bits-ui** only when shadcn doesn't provide it
- **All styling in app.css** via CSS variables (no inline Tailwind)
- **Svelte 5 runes**: `$props()`, `$state()`, `$derived()`, `$effect()`
- **Early returns**, single responsibility, max 20 lines per function
- **Language**: EN for code, comments, docs

## fal.ai Models

| Model | Use | Endpoint |
|-------|-----|----------|
| GPT-Image 1.5 | Text → Image | `fal-ai/gpt-image-1.5` |
| GPT-Image Edit | Image → Image | `fal-ai/gpt-image-1.5/edit` |
| Hunyuan3D-v3 | Image → 3D | `fal-ai/hunyuan3d-v3/image-to-3d` |
| Meshy v5 | Mesh optimization | `fal-ai/meshy/v5/remesh` |

## API Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/generate` | POST | Image generation |
| `/api/generate-3d` | POST | Hunyuan3D image-to-3D |
| `/api/remesh` | POST | Meshy v5 mesh optimization |
| `/api/health` | GET | Health check |

## Documentation

- `dev/ARCHITECTURE.md` — System architecture, data flow
- `dev/PLAN.md` — Project phases, status
- `dev/WORKFLOW.md` — Development workflow
- `dev/HANDOVER.md` — Session handover notes

## Workflow

1. Use `/start` to begin sessions
2. Follow `dev/WORKFLOW.md`
3. Update `dev/HANDOVER.md` at end

*Updated: 2026-01-13*
