# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Nodus** is a structured knowledge collaboration platform built on SvelteKit. It features an infinite canvas with mind maps as the core interaction model and Git-like collaboration workflows with Pull Requests for knowledge evolution.

## Development Commands

**Package Manager**: Bun (not npm)

```bash
# Dependency Management
bun install             # Install dependencies

# Development
bun run dev              # Start development server (Vite + SvelteKit)
bun run build           # Build for production
bun run preview         # Preview production build

# Type Checking
bun run check           # Run svelte-check for type checking
bun run check:watch     # Type checking in watch mode
bun run prepare         # SvelteKit sync

# Code Quality
bun run lint            # ESLint checking
bun run format          # Prettier formatting

# Adding shadcn-svelte Components
bunx shadcn-svelte@latest add [component-name]
```

## Technology Stack

- **Package Manager**: Bun - Fast JavaScript runtime and package manager
- **Framework**: SvelteKit 2.49.1 + Svelte 5.45.6 (using runes syntax)
- **Canvas**: @xyflow/svelte - for infinite canvas and node-based interactions
- **Styling**: Tailwind CSS 4.1.17 + shadcn-svelte components
- **Language**: TypeScript 5.9.3 with strict mode
- **Build Tool**: Vite 7.2.6

## Architecture

### Directory Structure

```
src/
├── lib/
│   ├── components/
│   │   ├── canvas/         # Canvas-related components (mind-flow, custom-node)
│   │   ├── panels/         # Side panels (details-panel, edit-panel)
│   │   └── ui/             # Base UI components (button, icon, etc.)
│   ├── stores/             # Svelte state management
│   │   ├── mindMapStore.js # Core canvas state (uses runes)
│   │   └── uiStore.js      # Global UI state
│   ├── utils/              # Utility functions
│   │   ├── graphLogic.js   # Graph data operations
│   │   └── validation.js   # Validation logic
│   └── styles/             # Global styles
├── routes/                 # SvelteKit routes
└── app.html
```

### Path Aliases

- `$lib` → `/src/lib`
- `$lib/components` → `/src/lib/components`
- `$lib/components/ui` → `/src/lib/components/ui`
- `$lib/hooks` → `/src/lib/hooks`
- `$lib/utils` → `/src/lib/utils`

### State Management with Svelte 5 Runes

The project uses Svelte 5's runes for reactive state management:

```javascript
// Store pattern (lib/stores/mindMapStore.js)
export let nodes = $state([]);
export let edges = $state([]);
export let selectedNodeId = $state(null);

export function addNode(newNode) {
  nodes = [...nodes, newNode]; // Immutable updates
}
```

**Key principles**:
- Use `$state` for reactive state
- Use `$derived` for computed values
- Use `$effect` for side effects
- Always create new references when updating arrays/objects (immutable updates)

## Component Conventions

1. **Naming**: Components use `kebab-case` with lowercase letters and hyphens (e.g., `graph-node.svelte`, `details-panel.svelte`), utility functions use `camelCase`
2. **Single Responsibility**: Separate canvas, panels, and business logic
3. **Props**: Define clear TypeScript interfaces with defaults for optional props
4. **Events**: Use Svelte event dispatching; parent components listen with `on:eventName`

## Canvas Development Guidelines

1. **Node Types**: Register custom node types (e.g., `mindNode`) in `mind-flow.svelte`
2. **Event Handling**: Handle canvas events (node clicks, connections) at the top level, then dispatch through state stores
3. **Performance**: For large graphs, consider virtual rendering or lazy loading of nodes

## Styling Guidelines

### Tailwind CSS First

The project uses **Tailwind CSS** as the primary styling approach. Always prefer Tailwind utility classes over custom CSS:

```svelte
<!-- Good -->
<div class="flex items-center gap-4 p-4 bg-white rounded-lg shadow-md">

<!-- Avoid -->
<div class="custom-container">
<style>
  .custom-container {
    display: flex;
    padding: 1rem;
  }
</style>
```

### When to Use Custom CSS

Use `<style>` blocks only for:
- Complex animations not achievable with Tailwind
- Component-specific pseudo-elements that require complex selectors
- Third-party library style overrides

### shadcn-svelte Components

The project uses **shadcn-svelte** as the base UI component library. Components are located in `src/lib/components/ui/`.

**Usage patterns**:
- Import components from `$lib/components/ui`
- Components are fully typed with TypeScript
- Use the `cn()` utility from `$lib/utils` to merge Tailwind classes
- Components follow the composition pattern with slot-based content

```svelte
<script>
  import { Button } from '$lib/components/ui/button';
  import { cn } from '$lib/utils';
</script>

<Button
  variant="default"
  class={cn('w-full', customClass)}
>
  Click me
</Button>
```

**Adding new components**:
```bash
bunx shadcn-svelte@latest add button
bunx shadcn-svelte@latest add card
bunx shadcn-svelte@latest add dialog
```

## Code Style

- **Commit Messages**: Follow [Conventional Commits](https://www.conventionalcommits.org/)
  - `feat(canvas): add node collapse/expand functionality`
  - `fix(api): fix missing PR submission data fields`
  - `docs: update README installation instructions`
- **Format**: Prettier configured (run `bun run format` before committing)
- **Lint**: ESLint configured (run `bun run lint`)
- **Git Hooks**: Husky for pre-commit automation (mentioned but not yet configured)

## Type Helpers

Available in `src/lib/utils.ts`:
- `WithoutChild<T>` - Omit child property
- `WithoutChildren<T>` - Omit children property
- `WithoutChildrenOrChild<T>` - Omit both
- `WithElementRef<T, U>` - Add element ref support
- `cn()` - Merge Tailwind classes using clsx and tailwind-merge

## Planned Features

The project is in early development. Key features yet to be implemented:
- Node collapse/expand interaction and visual logic
- Complete Pull Request submission and diff interface
- Real-time collaboration via WebSocket
- Unit tests and component tests
