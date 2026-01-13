# TypeScript/Svelte Development Rules

## Decision Tree (ALWAYS FOLLOW!)

```
1. Does this already exist in the codebase? → USE IT
2. Is there a library for this? → USE IT
3. Only as LAST RESORT → Write custom code
```

## Principles

- **KISS** - Simplest solution wins
- **Separation of Concerns** - One component = one responsibility
- **Single Responsibility** - One function = one purpose
- **Early Returns** - Validate first, exit early
- **Functions < 20 lines** - Break down complex logic
- **Self-documenting names** - Clear names over comments
- **Explicit types** - No `any`, always interfaces

---

## Tech Stack

| Component | Tool |
|-----------|------|
| Runtime & Package Manager | **Bun** |
| Framework | **SvelteKit 5** |
| UI Components | **shadcn-svelte** (primary), **bits-ui** (when needed) |
| 3D | **Threlte** + **Three.js** |
| VR | **@threlte/xr** |
| Styling | **Tailwind CSS v4** (OKLCH colors) |
| Linting & Formatting | **Biome** |
| Type Checking | **svelte-check** |

---

## Commands

```bash
# Dev server
bun dev

# Build
bun build

# Lint + Format (Biome)
bun lint              # Check only
bun format            # Check + fix

# Type check
bun check

# All quality checks
bun format && bun check

# Test
bun test
```

---

## Svelte 5 Runes

```typescript
// Props
let { prop }: Props = $props();

// State
let x = $state(0);

// Computed
const y = $derived(x * 2);

// Side effects
$effect(() => {
  console.log(`Value: ${x}`);
});
```

---

## Project Structure

```
src/
├── lib/
│   ├── api/           # API wrappers (fal-client.ts)
│   ├── components/    # UI components
│   │   ├── ui/        # shadcn-svelte components
│   │   └── ...        # Custom components
│   ├── stores/        # State management (.svelte.ts)
│   └── utils/         # Pure utility functions
├── routes/
│   ├── api/           # Server routes (FAL_KEY protected)
│   └── ...            # Pages
└── app.css            # Global styles (OKLCH theme)
```

---

## Styling Rules

1. **shadcn-svelte first** for all UI components
2. **bits-ui** only when shadcn doesn't provide the component
3. **All custom styles in `app.css`** via CSS variables and data-attributes
4. **No inline Tailwind** in components (use app.css)

---

## NEVER

- ❌ Use `any` type
- ❌ Write components > 200 lines
- ❌ Write functions > 20 lines
- ❌ Skip type definitions
- ❌ ESLint/Prettier (use Biome)
- ❌ Mention AI in commits

*Updated: 2026-01-13*
