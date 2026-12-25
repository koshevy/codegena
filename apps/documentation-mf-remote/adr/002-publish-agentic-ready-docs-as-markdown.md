---
status: proposed
date: 2026-12-22
decision-makers: Codegena project maintainers
---

# Publish agentic-ready Docs as Markdown

## Decision

An assistant fetching a document over HTTP cannot be expected to run a browser,
open an accordion or visit every tab. A comparison that exposes just the first
generator can give the reader the wrong answer.

> **Publish the same information in static HTML and Markdown.** Each Docs page
> MUST include its essential content in the HTML produced by Docusaurus. The
> Markdown build MUST read that HTML without executing JavaScript.

### ✍️ Authoring

- **Start with the answer.** Give the page a descriptive title and use headings
  that make sense when a section is read on its own. Use ordinary links with
  meaningful labels for related articles.
- **Include every result.** A collapsed FAQ MUST contain both the question and
  its answer at build time. Each comparison MUST include the name and output
  of every tool. Use `<noscript>` for labels or alternative views that would
  otherwise require interaction.
- **Keep examples usable.** Put code in `<pre><code>` with its original line
  breaks. Preserve the language and include any imports a reader needs. Use
  table headers to identify what each result measures. Keep a terminal command
  separate from the prompt and its output so readers can copy multiline input.
- **Provide a text alternative.** A chart can enhance an article. Its underlying
  information SHOULD also be readable as text, as in the roadmap's list of
  milestones and dates.

### 📦 Build and delivery

The [Docs target](../project.json) `build-md` depends on `build` with the same
Nx configuration. Both default to `hosted` for SSR. The static preview selects
`standalone`. Each run writes only to its own directory under
`dist/apps/documentation-mf-remote/`, so previewing the site cannot overwrite
the files Hono serves.

| Build | HTML | Markdown |
| --- | --- | --- |
| Standalone | `/guide/get-started/` | `/assets/md/guide/get-started/index.md` |
| Hosted | `/docs/guide/get-started` | `/docs/assets/md/guide/get-started/index.md` |

Each Docs and Blog page advertises its Markdown file in the HTML head with
an absolute `<link rel="alternate" type="text/markdown">` URL. The layout
provider keeps that URL in sync during navigation.

The [converter](../../../packages/util-agentic-ready-docs/README.md) parses
HTML with LinkeDOM, exposes no-script content, and uses Mozilla Readability
to isolate the article. It keeps the original article when extraction drops
content. Turndown writes fenced code and Markdown tables. The site root maps
to `assets/md/index.md`. Error pages and bundles are outside the
`**/index.html` pattern.

The [SSR Docker build](../../landing-mf-host-ssr/project.json) includes the
hosted assets. [Hono](../../landing-mf-host-ssr/src/app.ts) serves Markdown
as `text/markdown`. The browser and federated app continue to use the HTML
and UI described in [ADR 001](001-expose-docusaurus-through-rspack-federation.md).

## Why

Copying MDX would expose component imports and omit content produced by those
components. Rendering pages in an automated browser would couple the output
to timing and UI state. Using the built HTML keeps one source for writers and
lets readers retrieve a complete article in a single request.

## Costs and limits

The build performs another pass over both sites and stores a Markdown copy
of each page. **Content loaded only after hydration is absent from that copy.**
A new interactive component needs a static representation before the converter
can preserve it. Only links to pages
in the same conversion use the Markdown base path. For example, the hosted
guide links to `/docs/assets/md/overview/why/index.md`. Queries and fragments
survive the rewrite. Keep explicit IDs for question permalinks, legacy
sections and roadmap entries. External links, downloads and links to other site
features such as the Playground keep their original destinations.

## Verification

1. Run `npm exec -- nx run documentation-mf-remote:build-md` and repeat with
   `--configuration=standalone`. Each invocation MUST build only the selected
   variant. Compare a page's HTML with its file under `assets/md/`. Check the question
   and answer, code indentation, links and inactive tabs.
2. Run `npm exec -- nx test @codegena/util-agentic-ready-docs` to check path
   preservation and conversion against [the fixtures](../../../packages/util-agentic-ready-docs/src/convert-docs.spec.mjs).
3. Run `npm exec -- nx run landing-mf-host-e2e:e2e-ssr`. The
   [SSR-19 check](../../landing-mf-host-e2e/TESTCASES.md) reads the home
   page and a nested article without JavaScript and checks that a missing
   Markdown asset returns HTTP 404.
