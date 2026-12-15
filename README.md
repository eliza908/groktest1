# groktest1

A sticky monorepo for small tech demos. Each demo is a self-contained app under `apps/<kebab-slug>/` and runs on its own with Bun. Agents add demos here instead of opening a new repository.

- `AGENTS.md` — rules for agents adding a demo
- `skills/project-planning/SKILL.md` — plan before building
- `apps/` — one folder per demo
- `tracking/seen-bookmarks.json` — bookmark ledger with `proposed`, `built`, and `skipped` lists

Bookmark entries are objects with `id`, `title`, `url`, and `date`.
