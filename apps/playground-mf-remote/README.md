# Playground remote

The Module Federation remote runs the shared Codegena Playground for a
same-origin OpenAPI or JSON Schema URL.

```bash
npm exec -- nx serve playground-mf-remote
```

Open `http://localhost:8101/` to load the Account schema.
To open another file, encode its URL as the route's `specUrl` segment:

```text
/playground/%2Fspecifications%2Fone-password.json
```

The application shows the converting placeholder while it loads the view and
prepares the graph. Conversion and search use PWA's virtual HTTP services;
leaving a specification cancels its unfinished conversion.

## Federation

`playground_mf_remote/App` exports `App` and `createAppRouter`. The composition
owner creates the router once with its `appBuildId`, passes it to `App`, and
disposes it when the remote is unmounted. Standalone bootstrap owns that setup.
`App` accepts `appearance: { mode, onModeChange }` to share a theme across its
loading and ready views.

The landing host uses its own `/playground/:specUrl` route. It imports
`createSpecificationLoader` to load the selected specification and
`loadPlaygroundView` to render it. The Playground toolbar opens the landing
menu through `onSandwichButtonClick`. Example links appear only in that menu.
The embedding host must serve the compiled browser-service assets from its own
origin; PWA intentionally rejects cross-origin handler URLs.

## Checks

- `npm exec -- nx run playground-mf-remote:build`
- `npm exec -- nx run playground-mf-remote:lint`
- `npm exec -- nx run playground-mf-remote:test`
- `npm exec -- nx run playground-mf-remote-e2e:e2e`

See the [browser cases](../playground-mf-remote-e2e/TESTCASES.md) and [architecture decisions](adr/README.md).
