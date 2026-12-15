# Apps

Each demo is one self-contained folder:

```
apps/<kebab-slug>/
  PLAN.md          # written before implementation
  bunfig.toml      # [install] minimumReleaseAge = 259200, created before install
  ...              # official bunx create-* scaffold and the app
```

Run a demo from its own folder:

```bash
cd apps/<kebab-slug>
bun install && bun run dev
```

Folders do not share a root `package.json` or a workspace. An agent adds or updates only its own `apps/<slug>/` directory.
