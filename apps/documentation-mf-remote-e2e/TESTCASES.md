# Documentation remote browser cases

Run `npm exec -- nx run documentation-mf-remote-e2e:e2e`.
Use headless desktop Chrome and iPhone 15 with isolated contexts and no retries.

- **Implemented · P1 — Consent:** On a fresh standalone visit, check that the
  notice links to the local privacy article. Disable analytics and reload.
  The decision persists. Other journeys start with analytics already disabled.
- **Implemented · P0 — Documentation home:** Open the root page and follow Get started.
  Standalone HTML loads without requesting the federation container.
  Check that an old Generate TypeScript bookmark redirects without a hydration
  error in the prebuilt docs. Follow a moved CLI bookmark and verify that its
  query precedes the target section. See that the Comparisons card shows a moving
  gradient, which stands still with reduced motion.
- **Implemented · P1 — Missing page:** Open the 404 page, check its status and
  heading, then follow Back to Docs to the documentation home.
- **Implemented · P1 — Blog:** Check the left alignment and article typography of a post
  preview. Check that X and LinkedIn appear beside the author before and after following
  Read more. On desktop, hover a recent post, open it with Enter and check its active state.
- **Implemented · P1 — Page screenshots:** Compare the opening viewport of
  Documentation home, Promising areas, and Work locally in desktop and iPhone
  Chromium. Capture the source and Codegena result for Text patterns as literal
  types. Use light mode, reduced motion, and loaded fonts for each capture.
- **Implemented · P0 — Documentation navigation:** Open articles in Overview, Guide,
  Quality, and Project info. Verify that the old Core features bookmark still opens
  the article at its new URL.
- **Implemented · P0 — Why article:** Open all three TypeScript tabs with the
  keyboard or pointer, check code indentation, and verify that the Playground
  demo loads.
- **Implemented · P1 — Why illustrations:** Open the screenshot and animated
  demo in fullscreen, read the caption, and return focus to each illustration.
- **Implemented · P1 — FAQ:** Read the question groups in the table of contents.
  Check that questions use body-size text and accordion spacing, then expand a
  question to see its answer. Follow an inline code link. Open a question’s permanent link,
  move through browser history and reload it. With JavaScript disabled, read every answer
  and follow the links to a question, the roadmap tasks, and the CLI output section.
- **Implemented · P1 — Roadmap:** Collapse and reopen the OpenAPI 3 task group
  from the keyboard. Follow YAML input (simple) and see the YAML comparison
  heading without reloading the page. Use Back to return to the roadmap. Scroll
  the date columns horizontally and check that vertical input scrolls the page.
  Hover the YAML bar to see its tooltip on desktop. Swipe to the dates on mobile.
  Drag the divider to resize the task list on desktop.
- **Implemented · P1 — Comparisons:** Read the source schema of a feature, then switch
  to the results of Codegena and another tool. Do the same for OpenAPI
  requests, responses, parameters, headers, `nullable`, `readOnly`, `writeOnly`,
  discriminators, webhooks and callbacks, then compare the generated
  file trees, the syntax errors and the API results.
  Open an API feature from its table. Check that YAML is marked as not supported
  by Codegena. See the stress test times and its link to the GitHub specification.
  Open the built page with JavaScript disabled. Check that the page fits the
  viewport and the Array tuples cells contain each tool's verdict as text.
  Read each labelled source and result without switching tabs. With JavaScript enabled,
  check that only selected examples mount their code editors and that tab
  selections survive section links and browser Back.
  On a direct visit in dark mode, the document uses the theme background and
  starts loading Golos before the article appears. The loaded page reuses that font.
  Each external tool link shows a square external-link icon with a gap after the label.
- **Implemented · P1 — Plugins overview:** See a card for every plugin, with
  a status chip on the planned ones, under Validators, HTTP Clients and Other. Open AJV validators
  from its card.
  Open and reload AJV validators in the development docs in light mode. In
  prebuilt docs, follow the AJV card from Plugins overview. The article links
  use light-mode colors from the first client render.
- **Implemented · P1 — About page:** Check that the author's portrait loads, then
  follow the link to the Contribute article.
- **Implemented · P1 — LLM documentation index:** Open `llms.txt` from
  Overview and check that the root asset opens in a new tab.
- **Implemented · P0 — Desktop sidebar:** Expand and collapse Tools from the
  keyboard, then open Plugin for Codex. Check the active article link and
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
- **Implemented · P1 — Article footer:** See the feedback panel and core version inside
  the article column. Check the contour artwork and docs issue link. Follow Contribute and
  Get support to their articles.
- **Implemented · P2 — Favicon:** Open Roadmap and status. Check that the Docs
  page declares the shared Codegena SVG and the icon URL serves it.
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
  Work locally keeps its heading hierarchy, and the footer uses its own typography.
  Prose and alerts use the local Roboto font. Headings and navigation use Golos Text.
  On wide screens, check that the header and article columns share the same
  centered width and that the sidebar has no dividing border.
- **Implemented · P1 — React in MDX:** Read the themed callout and switch between
  the source schema and generated TypeScript tabs with the keyboard and pointer.
- **Implemented · P0 — Article metadata:** Open the docs home in standalone
  and embedded mode. Follow the Overview card and verify that the article title,
  description, canonical URL and Markdown alternate update and survive a reload.
  The docs home has no breadcrumb JSON-LD. The article has a two-entry
  structured trail from Docs to the article's canonical URL.
- **Implemented · P0 — Federation entry:** A separately built Rspack host loads
  the public App export, opens documentation, and navigates with normal browser
  article URLs. Both host and remote keep the browser console free of warnings
  and errors, including the development hot-reload connection.

The default run uses the development server on port 8113 and a federation host
on port 8114. Use `DOCUMENTATION_E2E_SERVER=production` to run the same journeys
against the production build. Starter articles are MDX files.

The production appearance check delays the main script on Literals and
verifies the loading bar, styled navigation, and article reveal.
