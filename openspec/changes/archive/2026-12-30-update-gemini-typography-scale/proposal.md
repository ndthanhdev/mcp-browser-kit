# Proposal: Gemini-Scale App Typography

## Why

The default MUI typography scale (`14px` `body2`, `12px` `caption`) makes chat transcripts, sidebar entries, inputs, and settings feel cramped on desktop screens compared to modern AI chat interfaces like Gemini (`16px` chat prose with generous line height, clear heading hierarchy, and crisp `15px–16px` UI labels).

## What Changes

- **Theme-Wide Typography Scale (`packages/ui-lib/src/theme.ts`)**:
  - Increase base `typography.fontSize` to `16` and tune variants to a clean Gemini-like reading scale across the entire app (Dashboard, sidepanel, and Storybook):
    - `body1`: `1.0625rem` (`17px`, `lineHeight: 1.6`)
    - `body2`: `1rem` (`16px`, `lineHeight: 1.65`) — elevates all user/assistant messages, thread titles, and descriptions automatically
    - `subtitle1`: `1.0625rem` (`17px`)
    - `subtitle2`: `0.95rem` (`~15.2px`)
    - `caption`: `0.8125rem` (`13px`)
    - `button`: `0.9375rem` (`15px`)
- **Chat Markdown & Composer (`apps/ext-wxt`)**:
  - Update `MarkdownContent` (`markdown-content.tsx`) to give markdown headings a distinct hierarchy (`h1: 1.35em`, `h2: 1.2em`, `h3: 1.08em`), comfortable paragraph spacing, and a subtle elevated code-block surface (`brand.surfaceElevated`, `p: 1.5`) so unboxed assistant prose matches Gemini's clean reading rhythm.
  - Bump `Composer` input text from `0.9375rem` to `1rem` (`16px`).
- **Sidebar Typography & Spacing (`apps/ext-wxt`)**:
  - Bump `DashboardShell` sidebar labels (`+ New chat`, `More`, `Settings`, thread titles) from `0.9375rem` to `1rem` (`16px`), brand title `"MCP Browser Kit"` to `1.0625rem` (`17px`), widen the expanded sidebar (`272px → 296px`), and increase the expanded sidebar's left inset (`16px → 24px` shared left axis) for more breathing room.
  - Switch each thread item's hover-revealed overflow icon in `SessionListItem` from horizontal `MoreHorizIcon` to vertical `MoreVertIcon` (`⋮`) so it stays visually distinct from the horizontal `⋯` **More** nav item.

## Capabilities

### Modified Capabilities
- `ext-wxt-dashboard`: Establish a Gemini-inspired readable typography scale (`16px` body/chat prose and inputs, hierarchical markdown headings) across the app theme and Dashboard.

## Impact

- `packages/ui-lib/src/theme.ts`
- `apps/ext-wxt/components/elements/markdown-content.tsx`
- `apps/ext-wxt/components/fragments/composer.tsx`
- `apps/ext-wxt/components/screens/dashboard-shell.tsx`
