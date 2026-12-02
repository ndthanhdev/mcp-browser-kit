# AGENTS.md

MCP Browser Kit: an MCP server that lets AI assistants observe and control local browsers through a companion browser extension.

## Tech stack

- **Language:** TypeScript (ESM, `target` ES2024), strict project references
- **Runtime:** Node `^26`
- **Package manager:** Yarn `4.17.1` (Yarn Berry workspaces) — never use npm or pnpm
- **Monorepo orchestrator:** [moon](https://moonrepo.dev) (`moon run`, `moon check`)
- **Toolchain version manager:** proto (`.prototools`)
- **Lint/format:** Biome (not ESLint/Prettier)
- **Dependency consistency:** syncpack
- **Bundler:** tsup; **type emit:** `tsc --build`
- **Tests:** Playwright (extension E2E in `apps/ext-e2e`)
- **DI:** InversifyJS + `reflect-metadata`

## Commands

Run from the workspace root.

```bash
# Install
yarn install

# Full check across all projects (build + biome + syncpack) — mirrors CI
moon check --all

# Lint / format (Biome)
moon run scripts:biome-check        # check only

# Dependency consistency
moon run scripts:syncpack-lint
moon run scripts:syncpack-fix

# OpenSpec: validate specs/changes; fails if any change is not archived
moon run scripts:openspec-validate

# Build a project (e.g. server or an extension)
moon run server:build
moon run m3:build

# E2E tests (Playwright)
moon run ext-e2e:test

# MCP inspector against the built server
moon run server:mcp-inspector
```

CI runs via two workflows: `.github/workflows/pr-updated.yml` (PRs, `moon ci`) and `.github/workflows/workspace-updated.yml` (push to `main`/`release/*`, `moon check --all`). Both build via Dagger then run sharded e2e tests. Make them pass before considering work done.

## Constraints

### Spec-driven development (OpenSpec)

Any change that adds or alters behavior, public APIs, or architecture must go through an OpenSpec change in `openspec/` before code is written:

1. **Propose:** create the change (proposal, design, delta specs, tasks) with the `openspec-propose` skill. Get it reviewed before implementing.
2. **Apply:** implement against `tasks.md` with the `openspec-apply-change` skill, ticking tasks off as they land. If the plan changes, update the artifacts first (`openspec-update-change`).
3. **Archive:** once implemented, archive it with the `openspec-archive-change` skill in the same PR. `moon run scripts:openspec-validate` fails on any unarchived change.

Exempt: bug fixes that restore specified behavior, refactors with no behavior change, dependency bumps, chores, CI, and docs.