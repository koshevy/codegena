# Documentation remote decisions

These proposed records explain documentation rendering, embedding and publication.
Requirement words follow the [repository convention](../../../adr/README.md#requirement-language).

## Responsibilities

- **Browser integration** covers routing, styles and shared controls in the host.
- **Agent access** covers the content a reader can fetch without JavaScript.

## Reading order

1. [Expose Docusaurus through Rspack federation](001-expose-docusaurus-through-rspack-federation.md)
   — use the actual Docusaurus app, isolate its router, and reuse Codegena UI.
2. [Publish agentic-ready Docs as Markdown](002-publish-agentic-ready-docs-as-markdown.md)
   — preserve answers, examples and tables in both static builds.

The [shared UI decision](../../../adr/005-standardize-react-ui-toolkit.md)
defines the underlying theme and controls. The
[dependency decision](../../../adr/016-declare-dependencies-in-consuming-projects.md)
allows a private dependency when another application needs an incompatible major.

## Verification

The [browser catalog](../../documentation-mf-remote-e2e/TESTCASES.md) records
navigation, appearance, local editor loading, and federation coverage.

The [converter tests](../../../packages/util-agentic-ready-docs/src/convert-docs.spec.mjs)
check Markdown output. The [SSR catalog](../../landing-mf-host-e2e/TESTCASES.md)
covers delivery from the hosted assets directory.
