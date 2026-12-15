---
name: project-planning
description: Turn a fresh project idea into a focused, MVP-first plan that favors prebuilt solutions and opinionated frameworks over custom complexity.
---

# Project planning

Turn a fresh project idea into a focused, MVP-first plan that favors prebuilt solutions and opinionated frameworks over custom complexity.

## Workflow

1. Clarify the goal in one sentence and define the single-user MVP boundary: what ships in the first cut, what is explicitly out of scope.
2. Decompose the goal into a small set of manageable tasks. Group by user-visible outcome, not by layer.
3. Research frameworks and libraries that could absorb whole tasks (in parallel where possible). Prefer pre-built solutions unless a clear constraint rules them out.
4. Start from an official scaffold or starter via `bunx create-*` (`create-next-app`, `create-vite`, `create-t3-app`, `create-tanstack`, `create-expo`) instead of hand-rolling the skeleton.
5. Before any dependency install, create or preserve `bunfig.toml` with `[install] minimumReleaseAge = 259200`. Prefer scaffold flags that skip the initial install, then run `bun install`.
6. Pick an opinionated framework (for example Next.js or TanStack Start) when it improves organization. Skip framework-grade tooling for one-screen utilities.
7. For UI, initialize shadcn/ui with `bunx shadcn@latest init` and a minimalist preset; prefer shadcn blocks; add components on demand.
8. Lay out components and services in a logical, opinionated structure before writing code.
9. Keep the testing surface and git-hook surface minimal.
10. Produce a short plan: goal, MVP scope, task list, stack choices with one-line rationale, deferred items.

## Planning rules

- Build for one user first.
- Bun by default.
- Official scaffolds.
- `bunfig.toml` with `minimumReleaseAge = 259200` before installs.
- shadcn/ui with a minimalist preset.
- Prebuilt over bespoke.
- Boring, well-documented defaults.
- Cut features before clarity.
- One opinionated framework per project.
- Organize by feature once there is more than one screen.
- Tests only for critical logic.
- Git hooks only for formatting and fast checks.
- Defer anything not on the MVP path.
- Re-evaluate after the first end-to-end slice.

## Output shape

Write the plan to `apps/<slug>/PLAN.md` with:

- **Goal** in one sentence.
- **Single-user MVP** plus explicit outs.
- **Task list** oriented by user-visible outcome (vertical slices).
- **Stack** with a one-line rationale for each choice.
- **Deferred items** and why they wait.
