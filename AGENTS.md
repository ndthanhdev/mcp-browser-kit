# AGENTS.md

MCP Browser Kit: an MCP server that lets AI assistants observe and control local browsers through a companion browser extension.

## Mandatory workflow: OpenSpec

**Required before writing code or standalone plans.** Any non-exempt change must go through an OpenSpec change in `openspec/` using the `openspec-*` skills:

1. **Check existing specs:** Read `openspec/specs/` first to see current specified behavior.
2. **Propose (and wait for review):** Run `openspec-propose` (or `openspec-explore` first if requirements are unclear) to create `openspec/changes/<name>/` (proposal, design, delta specs, tasks). Get user review before writing implementation code.
   - **OpenSpec is the planning workflow.** Do not write a separate implementation plan instead of an OpenSpec change. If a harness's read-only plan mode prevents writing `openspec/changes/`, keep the harness plan brief and make `openspec-propose` + user review the first step before any code edits.
3. **Apply:** Implement against `tasks.md` with `openspec-apply-change`, ticking tasks off as they land. If the design or scope changes, update the artifacts first with `openspec-update-change`.
4. **Archive:** Once implemented, archive the change with `openspec-archive-change` in the same PR. `moon run scripts:openspec-validate` fails on any unarchived change.

- **Requires OpenSpec:** new features, UI/UX changes, MCP tools or tool guidance, public APIs, persistence/DI/architecture changes, and new runtime or dev-tooling behavior.
- **Exempt (only these):** bug fixes that restore already-specified behavior, pure refactors with no behavior change, dependency bumps, CI maintenance, and docs. When in doubt, use OpenSpec.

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