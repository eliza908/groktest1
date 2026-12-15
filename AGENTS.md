# Agent rules

This repository is a sticky monorepo for small tech demos. Add each demo as its own folder here. Do not create a new repository.

## Where a demo lives

Each demo is a self-contained app at `apps/<kebab-slug>/`. From that folder it must run with:

```bash
bun install && bun run dev
```

`<kebab-slug>` is lowercase kebab-case (for example `apps/markdown-preview/`). The folder owns its own dependencies, config, and scripts. There is no root `package.json` and no workspace setup.

## What you may change

- Add or update only your own `apps/<slug>/` folder.
- Update `tracking/seen-bookmarks.json` only when the task asks you to record a bookmark. Entries are `{ "id", "title", "url", "date" }` (`date` is `YYYY-MM-DD`) inside `proposed`, `built`, or `skipped`.
- Do not edit, rename, or delete another app's folder.
- Do not add shared root tooling, a root lockfile, or a new repository.

## Before you write the app

1. Plan first by following `skills/project-planning/SKILL.md`.
2. Write that plan to `apps/<slug>/PLAN.md` before implementation.
3. Use Bun as the runtime and package manager.
4. Start from an official scaffold via `bunx create-*` (`create-next-app`, `create-vite`, `create-t3-app`, `create-tanstack`, `create-expo`, or another official `create-*` starter). Do not hand-roll the skeleton.
5. Before any `bun install` or scaffold install, create `apps/<slug>/bunfig.toml` with exactly:

```toml
[install]
minimumReleaseAge = 259200
```

Prefer scaffold flags that skip the initial install, write `bunfig.toml` first, then run `bun install`.

6. For UI, initialize shadcn/ui with `bunx shadcn@latest init` and a minimalist preset. Add components on demand.

## Pull requests

Open the demo's changes as a pull request against this repository.

Every demo PR must attach both of the following, taken from the running app:

- at least one screenshot
- at least one video

A scaffolding change with no running app does not need media.
