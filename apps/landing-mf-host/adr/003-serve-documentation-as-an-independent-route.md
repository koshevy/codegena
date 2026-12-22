---
status: proposed
date: 2026-11-16
decision-makers: Codegena project maintainers
---

# Keep embedded routes in one session and serve static Docs through Hono

## Decision

> **The host router MUST keep Landing and Playground in one browser session.
> Hono MUST serve generated Docs pages under `/docs/`.**

- **🧭 Explicit URLs:** `/` shows landing. `/docs/*` shows documentation.
  Hono serves the public guide at `/playground`. The client router opens
  the 1Password example there. Each `/playground/:specUrl` session accepts
  a URL-encoded same-origin specification URL and can be bookmarked and reloaded.
- **📦 Lazy views:** Route loaders download federation modules only when
  needed. Landing renders the header and hero first. A deferred bundle owns
  the feature sections, footer, and illustration editor setup. The host
  warms navigation overlays as soon as their base views mount. Landing
  warms the Playground UI after the landing features are ready. Example
  selection owns conversion and editor
  initialization. In-app navigation keeps the shared converting placeholder
  for pending specifications. The embedded Docs loader preloads the requested
  article before mounting it.
- **⏳ First paint:** Host HTML links to the shared UI theme reset so the
  background and loading line can render before scripts. The first committed
  route or route error removes the startup class. The router still owns
  pending states for later navigation. Route errors use the host recovery
  screen and write diagnostics to the browser console.
- **💾 Files:** Startup registers the build-specific PWA worker after the first
  route commits. Ordinary browsing can use the file cache before a feature
  needs to connect a companion. See the
  [worker build contract](../../../packages/pwa/adr/002-identify-browser-workers-by-application-build.md).
- **🔗 Shared runtime:** The host shares React, React DOM, their JSX runtimes,
  and Emotion with the remotes. Build tools and other transitive dependencies
  **MUST NOT** become federation providers merely because Nx discovers them
  in the project graph.
- **🎮 Playground:** The host calls the remote's `createSpecificationLoader`
  and `loadPlaygroundView`. The host request signal owns cancellation;
  leaving a route aborts unfinished conversion. The remote MUST NOT create
  another router for these embedded sessions.
- **📚 Articles.** Server-rendered Landing opens generated Docs directly.
  The development host embeds Docs through federation. Only the production
  client shell needs a `HEAD` request to distinguish a direct Playground visit
  on Hono from a static SPA host. Hono marks Docs with `X-Codegena-Docs: static`.
  Embedded Docs forwards navigation to the host through a history adapter.
  The Docusaurus Router 5 runtime and host Router 7 runtime remain private.
- **🎨 Appearance.** Landing and static Docs read and write `codegena:theme`
  on their shared origin through `@codegena/ui-theme`. The host still supplies
  its appearance controls to embedded views.
- **🔗 Menus.** Header, overlays, and footer use router-aware links for host
  paths. Example selection updates `specUrl`. The embedded Playground returns
  to the saved landing scroll position. Embedded article fragment links use
  host navigation and retain the current article. Root-relative bundle URLs
  preserve fragment handling.
- **🌐 Hosting.** Hono serves the `hosted` configuration of Docs directly.
  The development host and standalone preview embed the `standalone` build
  through Module Federation. They serve the host entry document for embedded
  article URLs. See the [Docs build decision](../../documentation-mf-remote/adr/002-publish-agentic-ready-docs-as-markdown.md).
- **🎨 Loaded styles:** Documentation CSS activates only while its wrapper is
  mounted. Leaving docs MUST NOT restyle the landing page or Playground.
  Bootstrap supplies `DevModeEnvContext` for the session, so route changes
  cannot change its testing mode during unmount. See the shared
  [execution-mode contract](../../../adr/018-share-execution-mode-through-context.md).

## Why

Sharing a browser session preserves the Playground conversion and keeps the
selected specification in the address bar. Serving generated Docs pages gives
direct requests the article HTML. The development host keeps the federation
integration so it can open the same URLs during local development.

## Costs and limits

- **✅ Embedded session.** Landing and Playground retain the host theme and
  browser history. Conversion runs through PWA and app-owned workers.
- **⚠️ Two router versions:** Docusaurus needs its Router 5 context, but all
  embedded navigation goes through the host. The adapter must preserve URL
  resolution, state, Back/Forward, and cancellation.
- **⚠️ Document navigation.** Static Docs links leave the host session. The
  shared theme preference applies across the document navigation.

## Verification

- Desktop and iPhone 15 journeys open static Docs from Landing, reload the
  article, and return with the same saved theme.
- Playground journeys switch examples and navigate Back and Forward within
  the host session.
- Header checks compare height, background, and shadow with landing, and verify
  the selected article group, theme control, and GitHub icon link.
- Browser tests cover delayed downloads, conversion cancellation, navigation
  progress cleanup, and console diagnostics.
- Unit tests cover abandoned module loading, request-signal forwarding, failed
  downloads, and reuse of the remote's conversion loader.

See the [documentation decision](../../documentation-mf-remote/adr/001-expose-docusaurus-through-rspack-federation.md)
and [Playground decision](../../playground-mf-remote/adr/001-load-and-cancel-specifications-through-the-virtual-api.md)
for the remotes' responsibilities.
