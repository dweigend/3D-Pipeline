# Session Handover

## Next Session: Phase 3 v3 - Multi-View Refactor

**Focus:** Verbesserte Multi-View Generation mit Qwen, Nano Banana Pro Fallback, T-Pose, 6 Views

---

## Last Session Summary

- ✅ Phase 3 v1 implementiert (Flux LoRA Multiple Angles)
- ❌ Problem: Inkonsistente Details (Brille fehlt), grüner Hintergrund
- ✅ Recherche durchgeführt (User Reviews, optimale Winkel, T-Pose)
- ✅ Plan v3 erstellt mit Verbesserungen

---

## Erkannte Probleme

1. **Grüner Hintergrund** - Flux LoRA hat keine Background-Kontrolle
2. **Inkonsistente Details** - Brille fehlt, Proportionen variieren
3. **Nur 4 Views** - 6 Views mit 45° Winkeln sind besser für 3D
4. **Keine T-Pose** - Characters ohne T-Pose schwerer zu rekonstruieren

---

## Nächste Tasks

### 1. fal-client.ts erweitern

```typescript
// NEU
removeBackground(imageUrl)      // BiRefNet
analyzeImage(imageUrl, prompt)  // LLaVA-Next
regenerateView(imageUrl, desc, view, model)
generateViewNanoBanana(imageUrl, prompt)

// UPDATE
generateMultiViews() → Qwen statt Flux, 6 Views
```

### 2. Neue API Routes

- `/api/remove-background` - BiRefNet
- `/api/analyze-image` - LLaVA-Next
- `/api/regenerate-view` - Einzelner View mit Model-Wahl

### 3. UI Updates

- 6-View Grid (2x3)
- Regenerate-Dropdown pro View: Qwen / Nano Banana Pro
- T-Pose Option bei Bild-Generation

---

## Optimierte View-Winkel

```typescript
const OPTIMAL_VIEWS = [
  { name: 'front', azimuth: 0, elevation: 15 },
  { name: 'front-right', azimuth: 45, elevation: 15 },
  { name: 'right', azimuth: 90, elevation: 15 },
  { name: 'back', azimuth: 180, elevation: 15 },
  { name: 'left', azimuth: 270, elevation: 15 },
  { name: 'front-left', azimuth: 315, elevation: 15 },
];
```

---

## Models

| Model | Endpoint | Rolle |
|-------|----------|-------|
| Qwen Multiple Angles | `fal-ai/qwen-image-edit-2511-multiple-angles` | Default Multi-View |
| Nano Banana Pro Edit | `fal-ai/nano-banana-pro/edit` | Fallback Multi-View |
| LLaVA-Next | `fal-ai/llava-next` | Bildanalyse |
| BiRefNet | `fal-ai/birefnet` | Background Removal |

---

## Pipeline Flow

```
Original → BiRefNet → LLaVA → Qwen/Nano (6x) → BiRefNet (6x) → Output
```

---

## Detaillierter Plan

Siehe: `~/.claude/plans/encapsulated-churning-axolotl.md`

---

*Updated: 2026-01-13*
