# Coding Guidelines

## 1. Clean Code

- **Single Responsibility** — One function, one purpose
- **Early Returns** — Fail fast, reduce nesting
- **Small Functions** — Max 20 lines
- **Self-Documenting** — Names explain intent

## 2. Svelte 5

```svelte
let { prop }: Props = $props();     // Props
let x = $state(0);                   // State
const y = $derived(x * 2);           // Computed
$effect(() => { });                  // Side effects
```

## 3. Modular Architecture

```
src/lib/api/         → API wrappers
src/lib/components/  → Custom components
src/lib/stores/      → State (.svelte.ts)
src/routes/api/      → Server routes (secrets)
```

## 4. Separation of Concerns

| Layer      | Does         |
| ---------- | ------------ |
| Components | Render UI    |
| Stores     | Manage state |
| API        | Fetch data   |
| app.css    | All styling  |

## 5. shadcn-svelte First

**Default**: Use shadcn-svelte for all UI components.

```svelte
import {Button} from "$lib/components/ui/button"; import {Card} from "$lib/components/ui/card"; import
{Progress} from "$lib/components/ui/progress"; import {Tabs} from "$lib/components/ui/tabs";

<Button>Click</Button>
<Card.Root><Card.Content>...</Card.Content></Card.Root>
```

**Install components**:

```bash
bunx shadcn-svelte@latest add button card progress tabs slider
```

**Exception — bits-ui**: Only when shadcn doesn't provide the component or you need deep customization.

**Exception — Custom CSS**: Only for project-specific styles in `app.css`.

## 6. Styling in app.css

All custom styles go in `app.css` using CSS variables:

```css
:root {
	--accent: oklch(0.55 0.2 250);
}

/* Custom styles via data-attributes */
[data-pipeline] {
	@apply border-accent;
}
```

---

_Language: EN | Commits: type: message_
