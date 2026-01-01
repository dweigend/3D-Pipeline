# Development Workflow

Standard workflow for 3D Pipeline development.

---

## Quick Reference

```bash
# Start development
bun dev

# Before changes
git add -A && git commit -m "checkpoint: before xyz"

# After changes
bun check && bun lint && bun format
git add -A && git commit -m "feat: xyz"
```

---

## Session Workflow

```
1. CHECKPOINT
   git add -A && git commit -m "checkpoint: before xyz"

2. RESEARCH (if needed)
   * Context7: Framework docs
   * Web Search: Best practices

3. IMPLEMENT
   * Small, focused changes
   * One feature per commit

4. TEST
   bun dev        # Manual test
   bun check      # TypeScript check

5. LINT & COMMIT
   bun lint && bun format
   git add -A && git commit -m "feat: xyz"
```

---

## Commit Types

| Type        | Description                           |
| ----------- | ------------------------------------- |
| `feat:`     | New feature                           |
| `fix:`      | Bug fix                               |
| `refactor:` | Code restructure (no behavior change) |
| `style:`    | Formatting, CSS                       |
| `docs:`     | Documentation                         |
| `chore:`    | Build, dependencies                   |

**Examples:**

```bash
git commit -m "feat: add model viewer with orbit controls"
git commit -m "fix: correct fal.ai api error handling"
git commit -m "refactor: extract pipeline state to store"
```

---

## Development Sessions

### Sessions 1-4: Foundation (Complete)

| Session          | Status | Features                            |
| ---------------- | ------ | ----------------------------------- |
| 1. Foundation    | Done   | Threlte, shadcn-svelte, OKLCH theme |
| 2. Image Flow    | Done   | Upload, FLUX text-to-image          |
| 3. 3D Generation | Done   | Hunyuan3D, GLB viewer               |
| 4. Optimization  | Done   | Meshy v5 remesh, comparison view    |

### Session 5: Segmentation (TODO)

| Task               | Files                                     |
| ------------------ | ----------------------------------------- |
| SAM 3D Objects API | `src/routes/api/segment/+server.ts`       |
| Segment Viewer     | `src/lib/components/SegmentViewer.svelte` |

### Session 6: Polish (TODO)

| Task             | Description           |
| ---------------- | --------------------- |
| Error boundaries | Better error handling |
| Loading states   | Skeleton UI           |
| Deploy           | Docker setup          |

---

## Rules

1. Small, atomic commits
2. Always test before commit
3. Checkpoint before risky changes
4. Research first when uncertain
