# Session Handover

## Next Session: Phase 2 - Enhanced Image Pipeline

**Focus:** GPT-Image 1.5 Integration

---

## Last Session Summary

- ✅ Biome migration (replaced ESLint + Prettier)
- ✅ Project setup standardized
- ✅ Documentation restructured

---

## Open Items

- [ ] `fal-client.ts`: `generateImageGPT()` function
- [ ] `fal-client.ts`: `editImageGPT()` function
- [ ] `/api/generate`: Switch to GPT-Image 1.5
- [ ] `/api/edit-image`: New edit endpoint
- [ ] `ImageEditor.svelte`: Edit UI component
- [ ] `pipeline.svelte.ts`: Edit state + history

---

## Changed Files

| File | Change |
|------|--------|
| `package.json` | Biome instead of ESLint/Prettier |
| `biome.json` | New config |
| `CLAUDE.md` | Updated commands |
| `dev/WORKFLOW.md` | Rewritten |
| `dev/PLAN.md` | Phase structure |
| `.claude/rules/typescript.md` | New |
| `.claude/commands/start.md` | New |

---

## Context for Next Session

### GPT-Image 1.5 API

**Generation endpoint:** `fal-ai/gpt-image-1.5`
```typescript
{
  prompt: string,
  image_size: '1024x1024',
  quality: 'medium',
  background: 'opaque',  // Important: solid white
  output_format: 'PNG'
}
```

**Edit endpoint:** `fal-ai/gpt-image-1.5/edit`
```typescript
{
  prompt: string,
  image_urls: [imageUrl],
  input_fidelity: 'high',  // Keep original structure
  output_format: 'PNG'
}
```

### Prompt Strategy

```typescript
// For white background
const fullPrompt = `${prompt}, isolated object on pure white background, product photography style`;
```

---

## Next Steps

1. Read `dev/PLAN_SKETCH.md` for API details
2. Implement `generateImageGPT()` in fal-client.ts
3. Test generation with white background

---

*Updated: 2026-01-13*
