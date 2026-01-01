# Development Workflow

Standard-Workflow für die 3D Pipeline Entwicklung.

---

## Session Workflow

```
┌─────────────────────────────────────────────────────────┐
│                    SESSION WORKFLOW                      │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  1. CHECKPOINT                                           │
│     git add -A && git commit -m "checkpoint: vor xyz"    │
│                                                          │
│  2. RESEARCH (bei Bedarf)                               │
│     * Context7: Framework Docs                           │
│     * Web Search: Best Practices                         │
│                                                          │
│  3. IMPLEMENT                                            │
│     * Kleine, fokussierte Änderungen                    │
│     * Ein Feature pro Commit                             │
│                                                          │
│  4. TEST                                                 │
│     bun dev        # Manuell testen                      │
│     bun check      # TypeScript prüfen                   │
│                                                          │
│  5. LINT & COMMIT                                        │
│     bun lint                                             │
│     git add -A && git commit -m "feat: xyz"             │
│                                                          │
│  6. DOCS                                                 │
│     * dev/UEBERGABE.md aktualisieren                    │
│     * dev/ROADMAP.md Fortschritt markieren              │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## Development Sessions

### Session 1: Foundation Setup

**Ziel:** Projektstruktur, Dependencies, Basic Viewer

```bash
git add -A && git commit -m "checkpoint: vor 3d-pipeline setup"
```

| #   | Task                    | Dateien                                                 | Test               |
| --- | ----------------------- | ------------------------------------------------------- | ------------------ |
| 1.1 | fal.ai Client Setup     | `.env`, `src/lib/api/fal-client.ts`                     | API Key validieren |
| 1.2 | Threlte Installation    | `package.json`, `src/lib/components/ModelViewer.svelte` | Cube rendern       |
| 1.3 | shadcn-svelte Init      | `components.json`, `src/app.css`                        | Button rendern     |
| 1.4 | OKLCH Theme Integration | `src/app.css`                                           | Dark mode toggle   |

```bash
bun check && bun lint
git add -A && git commit -m "feat: add 3d pipeline foundation"
```

---

### Session 2: Image Generation Flow

**Ziel:** Bild-Upload und -Generierung

```bash
git add -A && git commit -m "checkpoint: vor image-generation"
```

| #   | Task                     | Dateien                                    | Test                     |
| --- | ------------------------ | ------------------------------------------ | ------------------------ |
| 2.1 | Image Uploader Component | `src/lib/components/ImageUploader.svelte`  | Drag & Drop funktioniert |
| 2.2 | Flux 2 Dev API Route     | `src/routes/api/generate-image/+server.ts` | Text -> Image            |
| 2.3 | Nano Banana Edit Route   | `src/routes/api/edit-image/+server.ts`     | Image -> Edited Image    |
| 2.4 | Pipeline State Store     | `src/lib/stores/pipeline.svelte.ts`        | State reaktiv            |

```bash
bun check && bun lint
git add -A && git commit -m "feat: add image generation flow"
```

---

### Session 3: 3D Generation Flow

**Ziel:** Image -> 3D Mesh mit Preview

```bash
git add -A && git commit -m "checkpoint: vor 3d-generation"
```

| #   | Task                    | Dateien                                     | Test               |
| --- | ----------------------- | ------------------------------------------- | ------------------ |
| 3.1 | Hunyuan3D-v3 API Route  | `src/routes/api/generate-3d/+server.ts`     | GLB generiert      |
| 3.2 | Queue Status Polling    | `src/lib/api/fal-client.ts`                 | Progress angezeigt |
| 3.3 | ModelViewer GLB Loading | `src/lib/components/ModelViewer.svelte`     | GLB wird angezeigt |
| 3.4 | Pipeline Stepper UI     | `src/lib/components/PipelineStepper.svelte` | Steps clickable    |

```bash
bun check && bun lint
git add -A && git commit -m "feat: add 3d generation with viewer"
```

---

### Session 4: Mesh Optimization

**Ziel:** Remeshing via Meshy v5

```bash
git add -A && git commit -m "checkpoint: vor mesh-optimization"
```

| #   | Task                   | Dateien                                    | Test                 |
| --- | ---------------------- | ------------------------------------------ | -------------------- |
| 4.1 | Meshy Remesh API Route | `src/routes/api/remesh/+server.ts`         | Mesh wird remeshed   |
| 4.2 | Parameter Panel        | `src/lib/components/ParameterPanel.svelte` | Polygon count slider |
| 4.3 | Before/After Viewer    | `src/lib/components/CompareViewer.svelte`  | Side-by-side         |
| 4.4 | Export Options         | `src/lib/components/ExportPanel.svelte`    | GLB/FBX download     |

```bash
bun check && bun lint
git add -A && git commit -m "feat: add mesh remeshing with comparison"
```

---

### Session 5: Segmentation

**Ziel:** Mesh-Segmentierung via SAM 3D (fal.ai)

```bash
git add -A && git commit -m "checkpoint: vor segmentation"
```

| #   | Task               | Dateien                                   | Test                |
| --- | ------------------ | ----------------------------------------- | ------------------- |
| 5.1 | SAM 3D Objects API | `src/routes/api/segment/+server.ts`       | Objekte segmentiert |
| 5.2 | SAM 3D Body API    | `src/routes/api/segment-body/+server.ts`  | Human-Meshes SMPL   |
| 5.3 | Segment Viewer     | `src/lib/components/SegmentViewer.svelte` | Parts farbig        |
| 5.4 | Part Export        | `src/lib/components/PartExport.svelte`    | Parts als GLB       |

```bash
bun check && bun lint
git add -A && git commit -m "feat: add mesh segmentation via SAM 3D"
```

---

### Session 6: Polish & Deployment

**Ziel:** UI-Feinschliff, Error Handling, Deploy

```bash
git add -A && git commit -m "checkpoint: vor polish"
```

| #   | Task              | Dateien                            | Test                |
| --- | ----------------- | ---------------------------------- | ------------------- |
| 6.1 | Error Boundaries  | Alle Components                    | Fehler angezeigt    |
| 6.2 | Loading States    | Alle API Routes                    | Skeleton UI         |
| 6.3 | Responsive Design | `src/app.css`                      | Mobile funktioniert |
| 6.4 | Deploy Setup      | `Dockerfile`, `docker-compose.yml` | Container läuft     |

```bash
bun check && bun lint
git add -A && git commit -m "feat: polish ui and add deployment"
```

---

## Quick Reference

```bash
# Entwicklung starten
bun dev

# Vor Änderungen
git add -A && git commit -m "checkpoint: vor xyz"

# Nach Änderungen
bun check && bun lint
git add -A && git commit -m "feat: xyz"

# Session beenden
# -> UEBERGABE.md aktualisieren
```

---

## Commit-Typen

| Typ         | Beschreibung                      |
| ----------- | --------------------------------- |
| `feat:`     | Neues Feature                     |
| `fix:`      | Bugfix                            |
| `refactor:` | Code-Umbau ohne Funktionsänderung |
| `style:`    | Formatierung, CSS                 |
| `docs:`     | Dokumentation                     |
| `chore:`    | Build, Dependencies               |

**Beispiele:**

```bash
git commit -m "feat: add model viewer with orbit controls"
git commit -m "fix: correct fal.ai api error handling"
git commit -m "refactor: extract pipeline state to store"
```

---

## Wichtige Regeln

1. **Kleine, atomare Commits**
2. **Immer testen vor Commit**
3. **Dokumentation aktuell halten**
4. **Bei Unsicherheit: Research zuerst**
5. **Checkpoint vor risikoreichen Änderungen**
