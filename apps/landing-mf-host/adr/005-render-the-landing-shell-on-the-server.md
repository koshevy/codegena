---
status: proposed
date: 2026-11-21
decision-makers: Codegena project maintainers
---

# Render the landing page on the server

The server-rendered home page includes the welcome view, all six feature
sections, Ideology, and the footer in the first HTML response. Visitors can
read the feature descriptions and follow links while the browser downloads
JavaScript.

## Decision

- **Render the shared home route.** The landing host builds a React renderer
  alongside its existing Rspack output. The Node app configures it at startup
  with the build ID from the browser's warmup manifest. The renderer matches
  and renders each home request.
- **Hydrate the existing router.** Server and browser share the home route,
  layout, and theme providers. The initial server theme is dark. The browser
  restores the saved appearance after hydration.
- **Cache pages at Caddy.** Public GET requests for the home page and Docs
  articles can reuse a full HTML response for 60 seconds. Requests with a
  query string, authorization, or a range bypass the page cache. On a miss,
  Hono renders the complete home page or serves the generated Docs file.
  Compose restarts Caddy when it updates the SSR service, clearing cached HTML.
- **Warm browser assets.** The [startup group](../bundle-warmup/bundle-warmup-config.json)
  lists scripts and stylesheets for the Service Worker. The browser can reuse
  these files when hydrating a new server-rendered document.
- **Enhance the feature story after paint.** The first HTML uses the same
  full-width stage, chapter order, and scroll distance as the live story.
  The interactive stage takes over when the deferred feature shell is ready.
  Its code examples stay readable while the selected editor loads.
  A failed download leaves the server-rendered chapters and links usable.
- **Serve from one origin.** Hono serves the Rspack assets, the Service Worker,
  and the federated bundles. It redirects `/docs` to `/docs/` and serves
  generated documentation pages and assets there. The hosted Docs build supplies
  Hono with the old article paths and index filenames to redirect permanently.
  Standalone Docs retains browser redirects. Missing articles return 404.
  The `/playground` entry includes a readable guide before JavaScript runs.
  The client router still opens the default example. Direct session requests
  receive the app shell with `X-Robots-Tag: noindex`.
  The [local Caddy stack](../../landing-mf-host-ssr/README.md) terminates HTTPS
  and HTTP/3 on port 443. Browsers revalidate HTML with Caddy and can reuse
  content-hashed files for one year.
- **Separate the artifacts.** Deploy `landing-mf-host`, `landing-mf-host-renderer`,
  `landing-mf-host-ssr`, and `documentation-mf-remote/hosted` under the same
  output directory. Nx builds the browser, renderer, and Docs artifacts as
  dependencies of the Node app.

## Verification

Run `npm exec -- nx serve landing-mf-host-ssr` to serve the app at
`127.0.0.1:8104`. Run `npm exec -- nx run landing-mf-host-e2e:e2e-ssr` to
verify the full page with JavaScript disabled, keep the feature bundle pending
during hydration, verify Caddy cache hits and reloads with warm browser assets,
and open static Docs and the federated Playground. The desktop and mobile Chromium checks use Linux
containers and share their image references across machines. The iPhone Safari
runner runs in Docker and drives the local Xcode simulator through Mobilecli.
[Landing E2E cases](../../landing-mf-host-e2e/TESTCASES.md#iphone-safari)
