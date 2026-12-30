---
status: proposed
date: 2026-10-13
decision-makers: Codegena project maintainers
---

# Keep generation and presentation packages in one dependency direction

## Why

Schema parsing, TypeScript generation, graph data, and browser views need to evolve independently. A reverse import from a foundational package into a consumer would make that boundary difficult to maintain.

## Decision

> [!IMPORTANT]
> **Dependencies MUST point from composition toward reusable contracts; a contract package MUST NOT depend on its consumer.**

- **📄 Shared example specifications.** [`@codegena/oas3-example-specs`](../packages/oas3-example-specs/package.json) exports JSON and JSONC files directly. Apps, stories and parser tests read the same files. The package needs no build step. Tests keep their case-specific fixtures alongside the code they exercise.
- **🧩 Interpretation:** [`oas3-core`](../packages/oas3-core/package.json) owns schema meaning and generic visitor/results contracts. [`oas3-typescript`](../packages/oas3-typescript/package.json) adds TypeScript rendering and a CLI.
- **Graph conversion.** Graph Core accepts an array of `UltimateParserVisitor` instances from OAS3 Core. It **MUST NOT** import a concrete visitor or declare one as a package dependency. The caller supplies the visitors used for production and fixture conversion. [Graph conversion](../packages/graph-core/conversion/convert-source-to-graph.ts)
- **🔎 Search:** [`graph-search-core`](../packages/graph-search-core/adr/README.md) indexes graph data and owns suggestion identity and visit history. `graph-search-ui` presents those suggestions; Playground connects selection to its panels and editors.
- **🎨 Presentation:** [`ui-theme`](../packages/ui-theme/package.json) supplies tokens; [`graph-ui`](../packages/graph-ui/package.json) renders the graph; [`playground-ui`](../packages/playground-ui/package.json) composes the views.
- **Analytics consent.** [`ui-analytics/use-consent`](../packages/ui-analytics/use-consent/index.ts) owns consent storage and synchronization. The cookie notice in `ui-unified` consumes that entrypoint, and the analytics provider reads the same consent state.
- **🔔 Notifications:** [`notification-ui-core`](../packages/notification-ui-core/package.json) defines the React transport contract. [`notification-ui-notistack`](../packages/notification-ui-notistack/package.json) implements it; the playground mounts that adapter at its composition boundary.

A new cross-package contract **MUST** live in the lowest package that can express it without importing a consumer. Siblings **MUST** use public `@codegena/*` entrypoints. This decision describes intended direction; it does not claim every boundary is currently enforced by Nx tags.

### 📦 CLI packaging exception

`oas3ts graph <schema> --format=web` opens the converted graph in the same Playground
that runs in the browser. To ship that UI, `oas3-typescript:build-cli`
depends on `playground-mf-remote:build` through its `package-cli` task.
After both builds finish, packaging copies the browser files into
`static/playground-mf-remote/` in the canonical npm package and each alias.
The release and CLI delivery tests use this same assembly step.

This reverse dependency **MUST** stay in the Nx packaging tasks. The library's
build, tests and conversion engine stay independent of the application. At
runtime the CLI serves the files over HTTP and passes the URL of a precomputed
graph to the browser. [Local CLI workflow](021-test-the-built-cli-through-an-npm-workspace.md)

## Trade-offs

- **✅ Good:** OAS3 Core remains reusable without TypeScript UI, Monaco, or React dependencies.
- **✅ Good:** Graph data can serve several views without adopting their layout state.
- **⚠️ Cost:** Public exports and contract changes must be coordinated across affected packages. Some integration belongs in the higher-level composition package.

## Alternatives

- **One large package:** Fewer entrypoints, but unclear ownership and a larger dependency surface.
- **Each UI derives its own graph:** Avoids an adapter, but duplicates interpretation and couples views to one generator.

## Verification

Feature-local helpers need not become packages. A new boundary should not be created merely because two files look alike. Review the Nx graph for cycles, use declared dependencies and public exports, and run affected Nx lint and build targets.

The [transitive-node](001-use-transitive-nodes-as-schema-boundary.md), [declaration-group](003-represent-output-as-declaration-groups.md), and [graph-payload](004-use-framework-neutral-graph-payload.md) records describe the data crossing these boundaries.
