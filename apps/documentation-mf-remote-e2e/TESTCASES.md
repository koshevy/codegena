# Documentation remote browser cases

Run `npm exec -- nx run documentation-mf-remote-e2e:e2e`.
Use headless desktop Chrome and iPhone 15 with isolated contexts and no retries.

- **Implemented · P0 — Documentation home:** Open the root page and follow Get started.
  Check that an old Generate TypeScript bookmark redirects without a hydration
  error in the prebuilt docs.
- **Implemented · P0 — Documentation navigation:** Open articles in Overview, Guide,
  Quality, and Project info. Verify that the old Core features bookmark still opens
  the article at its new URL.
- **Implemented · P0 — Why article:** Open all three TypeScript tabs with the
  keyboard or pointer, check code indentation, and verify that the Playground
  demo loads.
- **Implemented · P1 — Why illustrations:** Open the screenshot and animated
  demo in fullscreen, read the caption, and return focus to each illustration.
- **Implemented · P1 — LLM documentation index:** Open `llms.txt` from
  Overview and check that the root asset opens in a new tab.
- **Implemented · P0 — Desktop sidebar:** Expand and collapse Tools from the
  keyboard, then open Playground standalone. Check the active article link and
  the alignment of the child icon with the parent label.
- **Implemented · P0 — Breadcrumbs:** Open Create own plugin and read its ordered
  trail. Check that the current item uses the same text color as its parent.
  Follow Home and use browser Back to restore the original article URL and trail.
- **Implemented · P0 — Article pagination:** Follow Previous to UI Playground,
  return to TypeScript library, and follow Next into Extend and contribute.
  The link labels identify each destination's category.
- **Implemented · P0 — Narrow navigation:** At narrow desktop and mobile widths,
  open the docs menu and navigate to CLI, AJV validators, and Plugin for Codex.
  Check that the AJV validators icon aligns with the Plugins label and that
  selecting an article closes the menu.
- **Implemented · P1 — Shared footer:** Open Terms of use and For investors
  and sponsors from the footer and verify the article URLs.
- **Implemented · P0 — Shared appearance:** Switch between light and dark themes.
  The page, shared code editor, logo, and footer follow the selected mode.
- **Implemented · P0 — Local code editor:** Open a code example and verify readable,
  highlighted code without requests to an editor CDN or browser errors.
- **Implemented · P1 — Article styles:** Check the transparent header at the
  top and its fade into the tinted surface after scrolling one rem. Verify that
  reduced motion disables the fade. Read highlighted shell and TypeScript examples
  with even padding and without a highlighted row. Check that inline code has the
  same styling and shadow inside and outside alerts, with no shadow in code blocks.
  The Matrix types warning list has compact spacing above and below its items.
  On wide screens, check that the header and article columns share the same
  centered width and that the sidebar has no dividing border.
- **Implemented · P1 — React in MDX:** Read the themed callout and switch between
  the source schema and generated TypeScript tabs with the keyboard and pointer.
- **Implemented · P0 — Federation entry:** A separately built Rspack host loads
  the public App export, opens documentation, and navigates with normal browser
  article URLs. Both host and remote keep the browser console free of warnings
  and errors, including the development hot-reload connection.

The default run uses the development server on port 8113 and a federation host
on port 8114. Use `DOCUMENTATION_E2E_SERVER=production` to run the same journeys
against the production build. Starter articles are MDX files.
