# mcp-tool-guidance Specification

## Purpose

Defines the operational guidance the MCP server exposes in its server instructions and tool descriptions so clients respect browser manifest-version constraints and pass required tool targets accurately.

## Requirements

### Requirement: Capture tab guidance states MV3 restriction up front

The `captureTab` tool description and the MCP server instructions SHALL state up front that `captureTab` works only on MV2 tabs and is blocked on MV3, and SHALL instruct agents not to call `captureTab` on `manifestVersion: 3` and to inform the user that screenshots require MV2 instead.

#### Scenario: Capture tab description leads with MV2-only constraint
- **WHEN** an agent lists the MCP tools
- **THEN** the `captureTab` description opens by stating it is MV2-only and blocked on MV3
- **AND** it tells the agent never to call `captureTab` on `manifestVersion: 3` and to tell the user screenshots require MV2

#### Scenario: Server instructions tell agents not to call MV3-blocked tools
- **WHEN** an MCP client reads the server instructions
- **THEN** the `MV3 blocked` guidance states not to call `captureTab` or `invokeJsFn` on `manifestVersion: 3` and to tell the user when a requested capability is unavailable on MV3

### Requirement: Human hint guidance lists the required target

The `showHumanHint` tool description and its `readablePath` input schema description SHALL explicitly require a target (`readablePath` preferred, or `x` and `y`) alongside `browserId`, `windowId`, `tabId`, `action`, and `message`.

#### Scenario: Human hint Requires line includes target
- **WHEN** an agent lists the MCP tools
- **THEN** the `showHumanHint` description's `Requires:` line includes a target (`readablePath`, or `x` and `y`)
- **AND** the `readablePath` input schema description states that a target (`readablePath` or `x` + `y`) is required
