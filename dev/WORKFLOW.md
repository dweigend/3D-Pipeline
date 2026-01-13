# Development Workflow

Standard workflow for 3D Asset Pipeline development.

## Principles

- **KISS** - Simplest solution wins
- **Separation of Concerns** - One module = one responsibility
- **Clean Code** - Readable > clever

---

## Steps

### 1. Checkpoint

**Trigger:** Before risky changes OR start of new feature

```bash
git add -A && git commit -m "checkpoint: 📍 before [description]"
```

---

### 2. Research

**Trigger:** Unclear requirements OR new technology
**Skip if:** Requirements clear AND solution approach known

```
1. CODEBASE: Does this already exist here?
   - Grep for similar functions/patterns
   - Read related files
   → If found: USE IT

2. LIBRARY: Is there a library for this?
   - Context7 for docs
   - WebSearch for options
   → If found: USE IT

3. ONLY THEN: Plan custom implementation
```

Tool priority: Codebase search > Context7 > WebSearch > Perplexity

---

### 3. Plan

**Trigger:** Complex tasks (multiple files OR architectural decisions)
**Skip if:** Trivial changes (typos, single-line fixes)

Use subagents for complex scope analysis:
- Explore agents (parallel, haiku) for finding files
- Plan agent (sonnet) for implementation strategy

---

### 4. Implement

**Trigger:** After plan OR after research

1. Small, focused changes
2. One feature/fix per iteration
3. Follow stack rules from `.claude/rules/typescript.md`

---

### 5. Verify

**Trigger:** After implement

```bash
# Lint + Format
bun format

# Type check
bun check

# Test (if applicable)
bun test
```

**Browser Test (Standard):**
Use Chrome Extension (claude-in-chrome) to test UI changes:
1. Start dev server: `bun dev`
2. Open app in Chrome via MCP tools
3. Test user flows visually
4. Check for errors in UI and console

**Max iterations:** 3

---

### 6. Commit

**Trigger:** After verify

1. `git add -A`
2. `git commit -m "type: emoji description"`
3. Update `dev/HANDOVER.md`
4. Update `dev/PLAN.md` (check off tasks)

---

## Issue Tracking

**Don't fix problems immediately!**

```
1. Discover problem
2. Create Issue: gh issue create --title "..." OR note in PLAN.md Backlog
3. Continue current task
4. Fix in dedicated session
```

---

## Commit Types

| Type | Emoji | Use |
|------|-------|-----|
| feat | ✨ | New feature |
| fix | 🐛 | Bug fix |
| refactor | ♻️ | Restructure |
| style | 💄 | Formatting |
| docs | 📝 | Documentation |
| chore | 🔧 | Maintenance |
| test | ✅ | Tests |
| checkpoint | 📍 | Stable state |

---

## Constraints

- NEVER mention AI in commits
- ALWAYS check codebase before writing new code
- ALWAYS test before commit
- ALWAYS update docs at session end

*Updated: 2026-01-13*
