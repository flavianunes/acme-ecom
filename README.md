# Acme — fashion store

Fashion e-commerce covering the **Storefront → Product page → Bag** flow, built with Next.js (App Router), React and TypeScript on top of [DummyJSON](https://dummyjson.com/docs/products).

> Acme is a fictional brand. The UI is in Brazilian Portuguese.

## Getting started

Requirements: Node at the version in [`.nvmrc`](.nvmrc) and pnpm at the version pinned in `packageManager` in `package.json`.

```bash
nvm install   # uses the version from .nvmrc
npm install -g pnpm@12.28.0
pnpm install
pnpm dev
```

> Node 25+ no longer ships Corepack, so pnpm is installed with `npm install -g`.

The app runs at <http://localhost:3000>.

### Scripts

| Script                          | What it does                                       |
| ------------------------------- | -------------------------------------------------- |
| `pnpm dev`                      | Development server                                 |
| `pnpm build` / `pnpm start`     | Production build and server                        |
| `pnpm lint`                     | ESLint (Next, TypeScript, strict `jsx-a11y`)       |
| `pnpm format:check`             | Prettier (with Tailwind class sorting)             |
| `pnpm typecheck`                | Generates Next route types and runs `tsc --noEmit` |
| `pnpm test` / `pnpm test:watch` | Vitest + Testing Library + axe                     |
| `pnpm test:coverage`            | Tests with coverage (v8)                           |

## Stack

- **Next.js** (App Router, Cache Components) + **React** + strict **TypeScript**
- **shadcn/ui** (neutral theme) + **Tailwind CSS** + `lucide-react` icons
- **Zod** at the API boundary
- **Zustand** (+ `persist`) for the bag
- **Vitest**, **Testing Library**, **vitest-axe** and **MSW** for tests
- **GitHub Actions**: format, lint, typecheck and tests on every PR

## Architecture

<!-- TODO: fill in as the deliveries land. -->

Feature-based layout in `src/features/{catalog,product,bag}`, each with `api/`, `model/`, `lib/` and `components/`, tests colocated with the code. `src/app` stays thin (routes, metadata and boundaries); `src/components/ui` holds only shadcn components and `src/components/layout` holds the app shell.

## Decisions and trade-offs

<!-- TODO: rendering and data strategy per page. -->

- **The URL is the source of truth** for filters, sorting, search and page: every storefront state is shareable and survives a reload.
- **Cached server data**: React Server Components fetch DummyJSON with `'use cache'` + `cacheLife`/`cacheTag`; there is no client-side cache library.
- **Currency**: API prices are in US dollars and shown as they come (`US$ 9,99`), without conversion.

## Accessibility

Target: WCAG 2.2 level AA, solved in the HTML and the components.

<!-- TODO: detail what was done and how it was validated. -->

- Skip link, landmarks, one `h1` per page and managed focus on navigation
- Everything operable by keyboard, focus always visible
- Changes announced with `aria-live`
- Respects `prefers-reduced-motion` and 200% zoom
- `eslint-plugin-jsx-a11y` in lint and axe in every component test
- Manual validation with a screen reader

### Why there is no accessibility overlay

Overlays (widgets that promise to "make the site accessible" with a script) were not used because:

- **They do not fix the accessibility tree.** Semantics, focus order and accessible names have to be solved in the HTML; an overlay only adds a layer on top.
- **They can conflict with real assistive technology**, such as the screen readers and magnifiers people already use and have configured.
- **They give no legal guarantee** of compliance.
- **They cost performance**: a third-party script, loaded on every page, competing with the content.

## With more time / next steps

- Evaluate **VLibras** (Brazilian Sign Language translation) loaded on demand, as a complement and never as a replacement for accessibility in the code.
- Evaluate **comfort features** (font size, high contrast) that respect system preferences.

## AI usage

<!-- TODO: describe how AI was used during development. -->
