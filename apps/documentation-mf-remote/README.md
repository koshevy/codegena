# Codegena documentation

A Docusaurus site exposed as a React Module Federation remote. It uses
Codegena's light and dark themes, local Monaco code blocks, shared wordmark,
and the same footer component as the landing page.

## Run locally

```bash
npm exec -- nx serve documentation-mf-remote
```

Open `http://127.0.0.1:8103`.

## Build static files

The `build` and `build-md` targets use the same Nx configurations. Both default
to `hosted`, which Hono serves at `/docs/`. Choose `standalone` to publish at
the site root or load Docs through Module Federation.

| Configuration | Output directory | Includes |
| --- | --- | --- |
| `hosted` | `dist/apps/documentation-mf-remote/hosted` | Static articles, sitemap and Hono redirects |
| `standalone` | `dist/apps/documentation-mf-remote/standalone` | Static articles, sitemap and federation entry |

Each command builds one configuration. To build HTML and browser assets, run
the command for your deployment.

```bash
npm exec -- nx build documentation-mf-remote
npm exec -- nx build documentation-mf-remote --configuration=standalone
```

## Build Markdown

`build-md` first runs `build` for the selected configuration. It converts each
`index.html` to `assets/md/<article>/index.md` inside that configuration's
output. See [ADR 002](adr/002-publish-agentic-ready-docs-as-markdown.md) for
the authoring guidelines.

```bash
npm exec -- nx run documentation-mf-remote:build-md
npm exec -- nx run documentation-mf-remote:build-md --configuration=standalone
```

The hosted [Get started guide](https://codegena.dev/docs/assets/md/guide/get-started/index.md)
uses the `/docs/assets/md/` prefix. To preview the [standalone guide](http://127.0.0.1:8113/assets/md/guide/get-started/index.md)
and the static site at `http://127.0.0.1:8113/`, run the standalone preview.

```bash
npm exec -- nx run documentation-mf-remote:serve-static
```

Docusaurus Faster selects **Rspack**. The local `rspack.config.mjs` adds
Module Federation and the shared Monaco configuration. Docusaurus calls its
extension hook `configureWebpack` for both bundlers; that name does not select
Webpack.

The Nx serve target uses an in-memory compiler cache because Rspack
can fail to render the development HTML template when it reuses its disk cache.

## Embed the remote

Register `documentation_mf_remote` with your federation host, pointing its
entry at the deployed `remoteEntry.js`. Mount it on `/docs/*` and serve the
host HTML for article URLs. For a request to `/docs/core-features/overview`,
load the module, preload the article without the `/docs` prefix, and pass
the basename:

```tsx
const documentation = await loadRemote('documentation_mf_remote/App');
await documentation.initializeDocumentation('/core-features/overview');

const Documentation = documentation.default;

<Documentation basename="/docs" />;
```

`loadRemote` is the host's typed Module Federation loader. Article links
update the URL under the supplied basename.
The default basename `/` supports standalone hosting. For an existing host router,
also pass `navigation` with its current location, action, and navigation/blocking
callbacks.
Article links then use the host's browser session, including Back/Forward.
Pass `appearance` to share the host's theme choice and change handler.
The [landing adapter](../landing-mf-host/src/app/documentation/) shows both props.
React is shared; Docusaurus's Router 5 context remains private because other
applications use Router 7.

The landing host already provides this integration. Run
`npm exec -- nx serve landing-mf-host` and open `http://localhost:8102/docs`.
Its build includes the documentation assets; a second server is not required.

## Edit content

- `docs/`: Article folders follow Overview, Guide, Quality, and Project info.
- Import fenced code examples from the neighboring `code-examples/` directory.
  Docusaurus renders these fragments inside articles and omits them from routing.
- Articles include Roadmap and status, Get started, Core features, Extend,
  Contribute, Security, Personal data privacy, FAQ, About, and Contacts.
- The Get started article renders a MUI callout and interactive Docusaurus
  tabs alongside their JSX source examples.
- `blog/*.mdx`: dated posts; `blog/authors.yml` holds author information.
- `sidebars.ts`: documentation order and article status labels.
- `sidebar-icons/`: local third-party artwork for the Guide.
- [Legacy article paths](legacy-article-paths.ts) define both the HTTP redirects
  served by Hono and the browser redirects for standalone and federated Docs.
- `documentation-theme-plugin.ts` generates the case-sensitive Docusaurus
  theme entry files. The implementations live in `src/navigation/`,
  `src/appearance/`, `src/blog/`, `src/code-block/`, and `src/dev-mode/`.

The privacy and security pages are a starting point. Deployment-specific
hosting and data-processing details must be reviewed before publication.

Do not use inline code in table headers: it has styling issues there. Write plain
text, such as `Operation ID`, and keep inline code for table cells.

## Verify

```bash
npm exec -- nx run documentation-mf-remote:lint
npm exec -- nx run documentation-mf-remote:typecheck
npm exec -- nx run documentation-mf-remote-e2e:e2e
npm exec --package=@codegena/audit-ci -- audit-ci
```

Browser cases live in the [companion E2E project](../documentation-mf-remote-e2e/TESTCASES.md).
They run headlessly on desktop and iPhone 15 with a separate server port.
The [architecture decision](adr/001-expose-docusaurus-through-rspack-federation.md)
explains the router and build boundaries.

Set `DOCUMENTATION_E2E_SERVER=production` to check the built remote and a
production federation host. Cross-origin deployments must allow font and
other remote-asset requests from their host's origin.
