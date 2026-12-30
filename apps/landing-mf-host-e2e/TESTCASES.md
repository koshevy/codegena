# Landing host E2E cases

**Status:** ✅ Implemented · ⏳ Needed

**Priority:** 🔴 P0 critical · 🟡 P1 important · 🟢 P2 supplementary

| Status | Priority | User path |
| --- | --- | --- |
| ✅ Implemented | 🔴 P0 | 01.01 — Open the welcome screen and check its stacked loop and CODEGENA wordmark, heading, actions, and image. |
| ✅ Implemented | 🔴 P0 | 01.02 — Scroll through the hero title, intro, prompt, and final heading into the second screen. Check the title’s accent colors in motion, its single color and line spacing at rest, the gently zooming contour pattern, and the second-screen code editor image. |
| ✅ Implemented | 🟡 P1 | 01.02 — Use a small desktop wheel gesture and verify the animated headline moves between whole-pixel scroll updates. |
| ✅ Implemented | 🔴 P0 | 01.02 — On a tall desktop viewport, keep headline text on screen while the install prompt appears. Verify both closing lines are fully visible as scrolling continues and reverses. |
| ✅ Implemented | 🔴 P0 | iPhone Safari — Use How to install and check that both closing headline lines stay on-screen and steady while scrolling into and back out of the JSON Schema boundary. |
| ✅ Implemented | 🔴 P0 | 01.07 — Enter the second screen and wait for its illustration to finish moving and scaling before capturing the code editor. The readiness check must not accept a nearly finished animation. |
| ✅ Implemented | 🟡 P1 | 01.03 — Copy the full AI assistant prompt from the hero icon button; its tooltip explains the action on keyboard focus. |
| ✅ Implemented | 🟡 P1 | 01.04 — As the playground panel enters, the hero contour pattern and glow fill the gaps on both sides while the panel covers them. |
| ✅ Implemented | 🔴 P0 | 01.05 — Use How to install to reach the complete AI prompt and the feature story. On a fresh visit, open the 1Password Connect specification directly from the hero Playground link. Check that the second screen peeks in without covering the hero controls. |
| ✅ Implemented | 🟡 P1 | 01.06 — Verify navigation links in the header and overlay, including the X, GitHub and LinkedIn destinations. On desktop, Get started and Playground appear above Theme with the same row spacing as the left; mobile starts beside the fixed close button and keeps GitHub in the social row. Check keyboard focus, the wordmark, and contact alignment. Follow Comparisons to the docs article. |
| ✅ Implemented | 🟡 P1 | 01.08 — Choose Light from the header theme menu, reload, and retain that choice. Check the light welcome and overlay images. The desktop overlay shows a labeled theme column, while the phone overlay offers three icon toggles. The Unified UI title uses primary text color until the blob covers the screen, then turns white. Scroll back to restore primary text color. “Select example:” stays near-white. |
| ✅ Implemented | 🟡 P1 | 01.09 — Open the theme menu with the keyboard and restore focus on Escape. Choose System and follow device color changes; explicit Dark and Light choices remain stable. |
| ✅ Implemented | 🟡 P1 | 01.10 — On desktop, select Light, System, and Dark from the full-page menu. Each selection closes the menu and returns focus to its button; reopening retains the selected choice. The Theme heading matches the left column's font size. |
| ✅ Implemented | 🟡 P1 | 01.12 — Keep the scroll invitation only in the welcome screen. On wide pages, its mouse wheel moves down and back; reduced motion stops it. At widths up to 700px, hide the progress lines and footer count, and leave the document scrollbar unmounted. Widening restores them and the page remains scrollable. |
| ✅ Implemented | 🟡 P1 | 01.13 — Keep the smaller logo centered between the header and title while its gradient flows. Turn on reduced motion and retain the still gradient. |
| ✅ Implemented | 🟡 P1 | 01.14 — Watch the shared wordmark's gradient flow in the footer. Turn on reduced motion and retain a still wordmark. The hero and both menu overlays reuse the same lettering. |
| ✅ Implemented | 🟡 P1 | 01.15 — At a 960px viewport, use the overlay menu instead of wrapping header links. Roadmap and status stays readable and Playground is last. |
| ✅ Implemented | 🔴 P0 | 01.16 — Hold the initial scripts to see the HTML loading line. Release them and hold the feature bundle for two seconds to see the warning. Both the warning and the landing loading line disappear when content arrives. |
| ✅ Implemented | 🟡 P1 | 01.17 — Open a bookmarked Ideology link and scroll to the section when the deferred content arrives. |
| ✅ Implemented | 🟡 P1 | 01.18 — Scroll Landing to 3,500 px, open Docs, then reopen the server-rendered home page in the same tab. React Router restores the saved position when the deferred features arrive. |
| ✅ Implemented | 🔴 P0 | 01.19 — Open the production landing page in a fresh tab and see the welcome view and navigation within a 1.05 MB uncompressed startup budget. |
| ✅ Implemented | 🟡 P1 | 01.20 — Load the page with JavaScript disabled. Check that the preload and stylesheet share the hashed reset URL, Golos preloads, and the themed message appears after 1.5 seconds. |
| ✅ Implemented | 🟡 P1 | 01.21 — Block the Nebula download, scroll to Unified UI, and open the Petstore example. |
| ✅ Implemented | 🟡 P1 | 01.22 — Click How to install, then open the menu as the hero scrolls. The hero stops moving and remains visible as the overlay slides in. |
| ✅ Implemented | 🟡 P1 | 01.23 — Hold the lower landing sections and observe the worker download the navigation overlay. Release the sections and see the worker download Search and the Playground entry while the editor and shaders remain deferred. Open the menu and verify it uses the cached script. |
| ✅ Implemented | 🟡 P1 | 01.24 — Open the landing page and check that its Web App Manifest requests portrait orientation and that both installation icons are available. |
| ✅ Implemented | 🟡 P1 | 01.25 — Read the cookie notice before feature bundles load, verify the privacy and repository links, and reload after declining analytics. |
| ✅ Implemented | 🟡 P1 | 01.26 — Open navigation with the cookie notice visible, then close the menu and return to the notice. |
| ✅ Implemented | 🟡 P1 | 01.27 — Scroll to Complexity management before the first script loads. Keep that section in view through hydration. |
| ✅ Implemented | 🟡 P1 | 01.28 — Open `#ideology`, scroll away and visit Docs. Reopen the bookmark and verify the section takes priority over the saved position. |
| ✅ Implemented | 🟡 P1 | CONSENT-01 — Open each documentation and blog page with a fresh browser context and find the cookie notice. |
| ✅ Implemented | 🟡 P1 | CONSENT-02 — Open Playground directly and find the same notice. |
| ✅ Implemented | 🟡 P1 | CONSENT-03 — Accept all or disable analytics in Docs, then navigate to landing, Playground, and another article without seeing the notice again. |
| ✅ Implemented | 🟡 P1 | CONSENT-04 — Accept all or disable analytics on Landing. Verify an already-open Docs tab dismisses its notice without reloading and the decision survives navigation and reload. |
| ✅ Implemented | 🔴 P0 | CONSENT-05 — Open Landing without recording consent, then disable analytics and reload. Neither Google Analytics nor Sentry sends data at any step of the dry run. |
| ✅ Implemented | 🟡 P1 | CONSENT-06 — Accept all on Landing and reload. The overview section view and a controlled browser error reach the intercepted analytics integrations on both visits. |
| ✅ Implemented | 🟡 P1 | 02.00 — Rotate to mobile landscape. Verify the level-two portrait prompt, hidden welcome screen, and static progress gradient. |
| ✅ Implemented | 🟡 P1 | 02.00 — Follow the centered progress blob down each feature's scroll path and see it restart at the next feature. |
| ✅ Implemented | 🟡 P1 | 02.00 — Scroll through a feature with WebGPU enabled and verify Chrome reports no layout shifts for the moving blob on desktop or mobile. |
| ✅ Implemented | 🟡 P1 | 02.00 — Watch the blob start growing about 100px before section 05 ends, remain smaller than the screen there, then fill section 06 and stop. |
| ✅ Implemented | 🟡 P1 | 02.06 — Choose each theme and open Unified UI. Pale description panels and example buttons retain dark accent text in both modes. |
| ✅ Implemented | 🟡 P1 | 02.06 — On desktop, once the blob fills the screen, hold its rendered frame and pause its shape morph. Further downward scrolling keeps it frozen; scrolling backward resumes the same animation without resetting it. |
| ✅ Implemented | 🔴 P0 | 02.06 — With live WebGPU rendering enabled, reach Unified UI, see Nebula draw, and check that the blob pauses at full size and resumes on backward scrolling. The full shader registry stays unloaded. |
| ✅ Implemented | 🟡 P1 | 02.00 — On mobile with WebGPU available, scroll forward and back. The CSS gradient moves with the scroll, hands off to the Unified UI background, and returns. The blob shader and hero halo stay unloaded. |
| ✅ Implemented | 🔴 P0 | 02.01 — Visit each JSON Schema code example. Check its file, declaration, description, and image. Verify all examples have highlighted code before selection, only the active example is accessible, and changing captions preserves the editor height and page scroll position. Desktop screenshots also check the lower edge of the code preview. |
| ✅ Implemented | 🟡 P1 | 02.01 — Scroll forward and back through the longer JSON Schema section; its active code example follows each equal share of the section's path. |
| ✅ Implemented | 🟡 P1 | 02.01 — Scroll inside a code slide by wheel or touch without moving the landing page. On mobile, pan through the preview, check that code text keeps its height during expansion, and scroll again in the drawer. |
| ✅ Implemented | 🟡 P1 | 02.02 — Read the CLI story with the same caption presentation as other illustrations, leave and return to the same scroll position, and check its image. |
| ✅ Implemented | 🟡 P1 | 02.02 — Scroll through command typing, greeting, and diagnostics; pause and reverse to verify that the terminal follows page position. |
| ✅ Implemented | 🟡 P1 | 02.02 — On desktop, a touchpad advances the page while terminal output fits; once output overflows, it scrolls inside the terminal. |
| ✅ Implemented | 🟡 P1 | 02.02 — On mobile, open the terminal peel during partial playback, close it, then continue scrolling to the complete output. |
| ✅ Implemented | 🟡 P1 | 02.03 — Expand `items/_common` and reveal a generated file. Verify the adjacent code slide stays outside the viewport, then check the image. |
| ✅ Implemented | 🟡 P1 | 02.03 — At 15%, 30%, 45%, and 60% of the section, expand `_common`, `vaults`, `vaults/_common`, and show the code example. Reverse scrolling to restore each prior state. |
| ✅ Implemented | 🟡 P1 | 02.03 — On desktop, manually collapse `vaults` in the preview. Continue scrolling and verify it reopens. |
| ✅ Implemented | 🟡 P1 | 02.03 — On mobile, open the folder drawer, expand `items` in its tree, and close the drawer. |
| ✅ Implemented | 🟡 P1 | 02.03 — Switch to the domain namespace example and inspect its filename, code, and explanation. |
| ✅ Implemented | 🟡 P1 | 02.03 — Switch from the folder tree to the code slide and back. On iPhone Safari and Chromium, verify their edges stay joined and the tree remains opaque throughout the animation. |
| ✅ Implemented | 🟡 P1 | 02.03 — On mobile, open the domain namespace code as a peel drawer. |
| ✅ Implemented | 🟡 P1 | 02.03 — On desktop, scroll the generated folder list with a touchpad while the page stays still. |
| ✅ Implemented | 🔴 P0 | 02.04 — Find the accessible GitHub API search button beside the circular invitation, open the dialog, and find a declaration from the prepared graph through the PWA virtual HTTP search service. |
| ✅ Implemented | 🟡 P1 | 02.04 — Open search, scroll against its backdrop, and confirm the landing page stays still until the drawer closes. |
| ✅ Implemented | 🟡 P1 | 02.05 — Scroll to the IDE plugins story and see the VS Code, JetBrains, and Cursor preview within the circular “Soon!” ring. Check its image. |
| ✅ Implemented | 🟡 P1 | 02.05 — Move between the graph-search and IDE stories; their rotating text circles keep the same screen center. |
| ✅ Implemented | 🟡 P1 | 02.06 — See the browser-based Unified UI message, “Select example:” heading, and three demo choices as the blob fills the screen and holds its position. The heading keeps the ideology headings' relative letter spacing on desktop and mobile. |
| ✅ Implemented | 🟡 P1 | 02.06 — Read opaque dark-secondary text on translucent contrasting surfaces in the description, demo buttons, and bottom progress labels. The pointer stays above the buttons, and the documentation link is absent only in Unified UI. |
| ✅ Implemented | 🟡 P1 | 02.06 — Choose each Unified UI demo; the button list zooms toward the chosen button's center while the section copy slides and fades away, then the full-screen overlay appears. Cancel the pending conversion and verify that the landing scene returns to its original scale. |
| ✅ Implemented | 🔴 P0 | 02.06 — Open the Petstore, 1Password, and GitHub examples through Module Federation. Each converts its selected same-origin specification through PWA, shows matching declarations in search, and opens its explicit specification URL. Escape closes search while keeping Playground open; Return to landing restores the opening scroll position with the selected example control available in the viewport. |
| ✅ Implemented | 🔴 P0 | 02.06 — Open GitHub on desktop and enable 8× CPU throttling before selecting Return to landing. After the Playground closes, the selected example returns to the viewport within five seconds at the opening scroll position. |
| ✅ Implemented | 🟡 P1 | 02.06 — Click the embedded Playground wordmark and return to the same landing scroll position. |
| ✅ Implemented | 🔴 P0 | 02.06 — Select the root namespace and a nested declaration in the embedded graph. Both code panels reveal the related lines. Check the active generated line against the declaration by name. Show all and closing/reopening details preserve navigation without native resize errors. |
| ✅ Implemented | 🔴 P0 | 02.06 — Expand/collapse a directory in List, select its declaration, and reveal a root warning. Both editors navigate, selection survives collapsing the directory, and the warning source can expand and collapse. F8 opens Monaco’s warning viewer inside the overlay. |
| ✅ Implemented | 🔴 P0 | 02.06 — Close the appearance menu with Escape, select a search result, open and close the source symbol picker, and return to landing. Open Petstore next and confirm the previous example's declarations do not leak into search. |
| ✅ Implemented | 🟡 P1 | 02.06 — Scroll through Unified UI and back; a full-width, 6rem-high glitch line appears after the blob fills the screen and follows the page from top to bottom. |
| ✅ Implemented | 🟡 P1 | 02.06 — Open Petstore from landing, then open its sandwich menu. The Playground remains visible and still during the slide. |
| ✅ Implemented | 🟡 P1 | 02.07 — Open the sandwich menu in each of the six feature chapters. Each chapter stays in view and in place as the overlay slides in. |
| ✅ Implemented | 🟡 P1 | 03.00 — Scroll from the playground to ideology and back; the playground recedes like a bottom peel, ideology contours zoom in on return, and the full-size Unified UI section remains visible before IDE Plugins returns. |
| ✅ Implemented | 🟡 P1 | 03.01 — Scroll through the final ideology section and read the complexity-management introduction and five numbered principles. |
| ✅ Implemented | 🟡 P1 | 03.02 — Reach the page footer. Check the wordmark, core package version, five link groups and the X, GitHub and LinkedIn destinations. Check its image. |
| ✅ Implemented | 🟡 P1 | 03.04 — Open the menu over Ideology and the footer. Their content stays visible and still until the overlay covers it. |
| ✅ Implemented | 🟡 P1 | 01.11 — Open the header theme menu without moving the header or changing the page width; the document scrollbar overlays content. |
| ✅ Implemented | 🔴 P0 | 02.06 — Open Playground's sandwich menu, confirm the shared wordmark and selected, disabled current example, switch examples, dismiss with Escape, and return to landing. Host and Playground share the saved theme. On desktop, check the Comparisons link to the docs. |
| ✅ Implemented | 🔴 P0 | 02.06 — Hold the conversion worker download in both dark and light appearance. The converting placeholder and ready Playground retain the host's theme. |
| ✅ Implemented | 🟡 P1 | 02.06 — Dolly buttons transition to the overlay's paper background; the glitch retains its dark-theme gradient in light appearance. |

## Playground on iPhone Safari

- **Implemented · P1 — SAFARI-LANDING-SWIPE-TOGGLE:** At the top of landing,
  pull the menu partway across the icon. The toggle gains its frosted surface
  while Docs passes underneath it, including as a cancelled swipe retracts.
  A longer swipe still opens the menu.
- **Implemented · P1 — SAFARI-PLAYGROUND-CONVERSION-MESSAGES:** Start Playground
  from the hero and hold conversion. Check the Codegena glyphs cycle and all 12 captions
  advance in order every six seconds while the artwork and Cancel stay fixed. The
  final caption holds until conversion is cancelled. Capture key loading frames.
- **Implemented · P1 — SAFARI-EMBEDDED-MENU-TRANSITION:** Open Playground's menu
  and sample each frame. The close button and drawer appear together, the toolbar
  stays aligned, and the close button finishes over its opener.
- **Implemented · P1 — SAFARI-LANDING-CONTINUITY:** Swipe from Unified UI into
  Ideology and back. The native status bar carries the section artwork each time.
- **Implemented · P1 — SAFARI-LANDING-NAVIGATION:** Scroll 60px and open the menu.
  Verify that its paper color covers the native status bar and visible menu.
- **Implemented · P1 — SAFARI-HERO-PENDING:** Open Playground from the top of
  the hero and after scrolling it. Hold conversion and swipe in both directions.
  Verify that both native Safari bars carry the loading surface, the landing
  scroll position stays fixed, and the conversion controls stay in place.
- **Implemented · P1 — SAFARI-JSON-FOCUS:** Open JSON Schema from the mobile panel
  switcher and tap the editable code. The viewport stays at its initial scale.
- **Implemented · P1 — SAFARI-PLAYGROUND-FRAME:** Open Playground from the hero
  and move the underlying document to both scroll limits. The Playground
  surface and toolbar stay at the top of the visible viewport.
- **Implemented · P1 — SAFARI-PLAYGROUND-EDGE-MENU:** Open Navigate in List
  mode and swipe inward from Safari's right edge. Open and close the overlay
  while keeping the wordmark and toolbar at their original positions.
- **Implemented · P1 — SAFARI-PLAYGROUND-KEYBOARD:** Tap near the bottom of the
  JSON editor, type, and dismiss the native keyboard. The toolbar and wordmark
  stay anchored at 1× and the editor resizes to fit.
- **Implemented · P1 — SAFARI-PLAYGROUND-SEARCH-KEYBOARD:** Open Search from List
  and Graph in the 1Password Playground. Type with Safari’s keyboard and choose
  the matching TypeScript file. The toolbar stays fixed, the backdrop covers
  the viewport, and search results fit above the keyboard. Capture the focused
  field, typed results, and selected file in native Safari.
- **Implemented · P1 — SAFARI-EXPANDED-FILE-TREE:** Expand folders and files in
  the first two levels of the 1Password tree. The toolbar stays fixed and the
  overlay still opens from its menu button.
- **Implemented · P1 — SAFARI-PLAYGROUND-PAN:** Open Playground from the hero and
  swipe over the toolbar and file list. Verify that the toolbar and document
  stay still throughout, then switch panels and open search. Verify the
  Suggested label lines up with its result icons.
- **Implemented · P1 — SAFARI-PLAYGROUND-SURFACE:** Open Playground from Unified
  UI and swipe in both directions. Verify that the wordmark stays behind the
  Safari status bar and the page reaches behind the address bar. Open the menu,
  check its uniform background at both edges, close and confirm the wordmark
  returns. Return to the same landing section and continue scrolling.
- **Implemented · P1 — SAFARI-PLAYGROUND-CONTENT-BEHIND-CHROME:** Open the
  1Password Playground from the hero and switch between JSON Schema, TypeScript
  in All files mode, and Navigate with expanded folders. Align a TypeScript
  line and the last file name with the address-bar sample strip. Check the
  native Safari captures for content behind the bar and confirm Has warnings
  stays above it. Check the menu’s even fill and the Graph attribution below
  the bar.
- **Implemented · P1 — SAFARI-HERO-PROMPT-BEHIND-CHROME:** Scroll until the hero
  prompt crosses the status bar. Check the native Safari capture for prompt text
  above the visible viewport edge.
- **Implemented · P1 — SAFARI-NESTED-CODE-SCROLL:** Open All files at `index.ts`.
  Swipe through its code, then past the end to scroll the outer file list.
- **Implemented · P1 — SAFARI-FILE-LIST-SCROLL:** Scroll the file list in three
  short steps. Verify that it settles between swipes and retains syntax colors.
  Restore the same list scroll position for the screenshot.
- **Implemented · P1 — SAFARI-GENERATED-WARNINGS:** Tap a warning from the file or
  declaration in Navigate. Generated file details shows the selected warning.
- **Implemented · P1 — PEEL-SWIPE:** Pan from the right edge of an expanded
  code drawer. Keep the drawer open and the navigation hidden. Close the drawer
  and use the same horizontal gesture to open navigation.
- **Implemented · P1 — PEEL-COLOR:** Open the same generated file before and after
  expanding. Match the opaque line-number gutter, editor, and drawer fill.
- **Implemented · P0 — PLAYGROUND-MOBILE:** Tap the 1Password demo at Unified UI.
  The button expands across all four corners. Use List with only the middle
  panel present. The header shows the panel switcher without a GitHub shortcut
  or double-Shift hint. Open navigation and verify the opaque close button covers
  its opener. Return to landing is the sole main link. Check the 2rem gaps
  above and below the theme controls, change the theme, close the drawer, and
  switch to Petstore.
- **Implemented · P1 — PLAYGROUND-PANEL-SWITCHER:** Open the 1Password demo.
  Select a generated file in Navigate, inspect its JSON Schema and TypeScript
  in their respective panels, and return to the expanded file tree. Reveal
  the source from a generated declaration. Confirm the mobile source panel
  has no hide button and a long press shows no tooltip.
  Check that the source editor and file list reach behind Safari’s toolbar,
  while the warning button ends above the translucent strip.
- **Implemented · P1 — PLAYGROUND-SINGLE-FILE:** Select a warning-free file
  from the 1Password tree and open TypeScript in Show selected. Check that the
  borderless editor fills the details panel and capture it in Safari. Swipe
  inside Monaco and reveal the last property above the Safari toolbar.
- **Implemented · P1 — PLAYGROUND-LOADING-TOOLBAR:** Hold the conversion request.
  Check that its placeholder fills behind Safari’s toolbar and Cancel conversion
  clears it. Release conversion and confirm Playground opens.
- **Implemented · P1 — PLAYGROUND-SAFARI-TOOLBAR:** Open the 1Password graph on
  iPhone Safari. The canvas fills behind the toolbar without padding and the
  zoom controls stay reachable. Switch to the file list and verify the central
  panel still fills the screen. Swipe through the expanded folders and confirm
  that the padding inside the list lets the last file clear the toolbar.
- **Implemented · P2 — PLAYGROUND-GRAPH-ATTRIBUTION:** Open Graph in Safari.
  The React Flow link is horizontally centered below the address bar, with a
  transparent background and translucent theme color.
- **Implemented · P0 — PLAYGROUND-MOBILE-GRAPH:** Open 1Password in Graph
  view and search for `error-response.ts`. Select the file inside the collapsed
  `_common` directory. Its declaration and edge appear, and the existing root
  declaration and edge stay visible during the selection.
- **Implemented · P0 — PLAYGROUND-RECOVERY:** Leave an obsolete remote entry in
  the worker cache and open Playground. Request the current entry and convert
  successfully. Open a missing specification and return from the error page.
  Chromium also reloads the same example after a bundle returns 404.

The desktop dolly case captures the full-screen handoff while conversion waits.

## Documentation routes

- **Implemented · P0 — DOCS-00:** Hold the Docs application script, check the HTML
  preloader, then display documentation and dismiss the line.
- **Implemented · P0 — DOCS-01:** Open `/docs/core-features/overview` directly, follow
  an article link, use Back/Forward, and reload the article at its browser URL.
- **Implemented · P0 — DOCS-02:** Open the docs home through the desktop header
  and follow Get started. The docs header is transparent at the top and shares
  the landing header’s surface, height, and shadow after scrolling.
- **Implemented · P0 — DOCS-03:** Confirm that hosted Landing opens Docs
  without a preliminary HEAD request or federation download. Open Docs through the footer and landing menu
  on desktop and iPhone 15.
- **Implemented · P0 — DOCS-04:** Open Docs from the embedded Playground's
  desktop menu. On phones, return to landing and open Docs from its menu.
  Confirm that documentation replaces the Playground and landing page.

- **Implemented · P0 — DOCS-05:** Navigate to Core features and let delayed
  progress work finish; the loading bar must remain absent after completion.
- **Implemented · P1 — DOCS-06:** Match the landing header frame and shadow,
  switch themes, and verify that Blog selection does not also select Docs.
- **Implemented · P0 — DOCS-07:** Open the default 1Password Playground from
  docs, verify its encoded `specUrl`, reload, and return to landing.
- **Implemented · P0 — DOCS-08:** Follow the CLI feature link to the CLI guide.
  Check the article URL and heading across Back and Forward, and confirm the
  terminal keeps its original styles.
- **Implemented · P0 — DOCS-09:** Open `/docs` directly and verify the native
  header gutters and hidden skip link, proving that layout CSS is active.
- **Implemented · P1 — DOCS-10:** Follow an article by keyboard; Tab must start
  at its skip link rather than continue through the old footer.
- **Implemented · P1 — DOCS-11:** On mobile, Back closes the open documentation
  menu first. A second Back returns to the previous article.
- **Implemented · P0 — DOCS-12:** Follow a table-of-contents link on desktop or
  mobile. Stay on the article, reveal the target heading, and reload its fragment.
- **Implemented · P0 — DOCS-13:** Open Roadmap and status, About, and Contacts
  through landing menus and footer. Return through the docs header wordmark,
  reload each article, and check its main-menu selection.
- **Implemented · P1 — DOCS-14:** Open Personal data privacy from the landing
  overlay's policy links.
- **Implemented · P1 — DOCS-15:** Check desktop menu and sidebar order, sidebar
  spacing, body-sized contents links, and pagination link styles. Follow the
  destination titles forward and back.
- **Implemented · P0 — DOCS-16:** Open the original documentation menu in dark
  and light themes at narrow desktop and mobile widths. Its drawer and backdrop
  fill the viewport and hide the consent notice until the menu closes.
  Dismiss it through the backdrop or close button, navigate
  to an article, and switch to the main menu without clipping its links.

- **Implemented · P1 — DOCS-17:** Scroll the desktop sidebar without moving
  the page. Open Zod from the expanded Plugins category and check that the
  sidebar keeps its scroll position. On Output modes, check the shared
  scrollbar color and scroll the article. Home remains accessible below the header.
- **Implemented · P1 — DOCS-18:** Expand JSON Schema on FAQ and Plugins on
  Promising areas. Check during each first expansion that the parent list
  never overlaps the next section.
- **Implemented · P1 — DOCS-19:** Follow an article heading from the desktop
  contents menu, then scroll to the next heading and check that the highlight moves.
- **Implemented · P0 — DOCS-20:** Block the Docs application script, read the
  generated article, and reload the same URL with hydration enabled.

- **Implemented · P1 — DOCS-21:** Fetch the LLM documentation index from
  the landing origin at `/llms.txt`. Verify that the plain-text guide links
  directly to Markdown for Get started, the AJV plugin and the roadmap.
  Check that both TypeScript package links retain their API section anchors.
- **Implemented · P1 — DOCS-22:** Open the embedded roadmap at the YAML row,
  follow the comparison link, and check that Back returns to the original anchor.
- **Implemented · P1 — DOCS-23:** Open Docs from the desktop overlay and visit
  the Why? article. Follow the Codegena logo back to Landing and compare
  menu typography, colors, and spacing. Check that both documents load the
  same Golos Text face once, with the Docs font declaration inlined.
- **Implemented · P1 — Landing typography:** Check representative descriptions,
  buttons, and documentation links for Roboto. Check that the main headings and
  navigation overlay use Golos Text.

Every documentation journey checks browser diagnostics. Desktop-only cases
follow the existing `@desktop-menu` convention.

## Server rendering

Run the [server rendering cases](ssr/server-rendering.spec.ts) with
`npm exec -- nx run landing-mf-host-e2e:e2e:ssr`. Nx builds the production
images and runs desktop and mobile Chromium alongside Bun and Caddy in
Docker Compose.

- **SSR-01.** With JavaScript disabled, verify Landing has one H1 naming the
  Codegena generator and both slogan lines remain visible. Check all six feature
  sections, Ideology, example links and footer links.
- **SSR-02.** Hold the startup script, then let the welcome view hydrate while
  the feature bundle is pending. Verify the saved theme, retained server
  content, and handoff to the live story at the same height. Open and reload
  static Docs. Verify the Landing theme appears in Docs, then change it there
  and follow the home link to see the same choice on Landing.
- **SSR-03.** Delay the Playground entry script and check that the loading line
  appears without flashing the guide. Resume the download and verify the default
  1Password session opens with its query intact.
- **SSR-04.** Fail the interactive bundle request and verify the complete
  server-rendered page stays available. Open Docs and return to the landing
  within the same browser session. Verify the live story loads on return.
- **SSR-05.** Wait for the worker to cache startup files. Reload and check the
  full server-rendered home page, cached assets, and highlighted code example.
  Evict the reset stylesheet and verify the next reload also includes full HTML.
- **SSR-06.** Hold the bootstrap bundle on mobile. Verify the menu button is
  visible and disabled. Release the bundle, open the menu with one click,
  and follow Personal data privacy.
- **SSR-07.** Open `/docs` with JavaScript disabled, follow the directory redirect,
  and check the article heading, canonical URL and Markdown alternate. Missing
  articles return HTTP 404 with a readable error page, a link back to `/docs/`
  and no Markdown alternate.
- **SSR-08.** Fail the regular Docs stylesheet and deferred scripts. Verify the
  saved theme, sidebar and article colors, and blocking fonts on the visible article.
- **SSR-09.** Delay the Docs scripts. Verify the loading bar stays over the page
  while the content is hidden, then release the scripts and check the article appears.
- **SSR-10.** Fail a lazy Docs script while the entry scripts load. Verify the
  generated article is readable and the loading bar disappears.
- **SSR-11.** Request Landing and an article twice. Check Caddy's cache hits,
  browser revalidation and the query-string bypass.
- **SSR-12.** Follow the sitemap advertised by `/robots.txt`. Check that Landing,
  the public Playground and canonical Docs URLs appear once. Individual sessions
  stay out of the sitemap. The old Docs sitemap redirects to the root, and the
  federation directory exposes no sitemap.
- **SSR-13.** Check that `/robots.txt` allows Playground crawls and advertises
  the agent guide. Follow the permanent redirect from `/llms.txt` to
  `/docs/llms.txt` and verify the plain-text guide. The federation directory
  must not expose another copy.
- **SSR-14.** Open Landing with a tracking query and JavaScript disabled.
  Verify its canonical address, Open Graph and Twitter card fields, structured
  data, and the 1200 × 630 preview image.
- **SSR-15.** Without JavaScript, read the Playground introduction, check the
  canonical URL and example link, and follow the guide to Exploration tools.
  Confirm the loading indicators are hidden.
  Direct session responses carry a noindex header and omit the canonical and
  homepage metadata. Both internal HTML filenames must return 404.
- **SSR-16.** With JavaScript disabled, follow old Docs links, including a
  CLI section and a bookmark with repeated and encoded query parameters. Check
  the HTTP 308 destinations and the sections displayed by the browser.
- **SSR-17.** Request Landing and Docs index files, including one for a moved
  article. Verify permanent redirects to their canonical addresses in one hop.
  Unknown index files and `/docs/404.html` return HTTP 404.
- **SSR-18.** Open the old Generate TypeScript fragment at the Docs root. The
  browser restores the section under `/docs/guide/get-started` with the query intact.
- **SSR-19.** Fetch the Docs home and Get started Markdown assets without
  JavaScript. Check the media type, headings, links and CLI example. A missing
  Markdown file must return HTTP 404.
- **SSR-20.** Read `/docs/llms.txt` locally and check its links starting with
  `https://codegena.dev/docs/assets/md/`. Fetch every generated Markdown file
  under `/docs/assets/md/` once from local SSR, including unlinked pages.
  Require nonempty Markdown, reject redirects and reject
  `Open this article at its new address`. Resolve internal links against the
  source article and check each destination and fragment against heading slugs
  and explicit IDs. Skip links outside the Markdown directory. Follow links
  starting at `llms.txt` and report the paths of any unreachable Markdown pages,
  including groups that link only to one another.
- **SSR-21.** Open Landing and follow the Docs link in the header or mobile menu.
  Verify Docs opens as a separate document. Use browser Back once and check that
  the original Landing page returns at `/` with the heading in view and no Docs
  loading screen. Open the theme menu to confirm the page responds to clicks.

- **SSR-22.** Hold the Landing script to check the first rendered logo
  position, then allow hydration and verify that its vertical position stays
  within one CSS pixel.

## Quality metrics

Run `npm exec -- nx run landing-mf-host-e2e:e2e:quality` with Docker Compose
running. Lighthouse connects to the dedicated Chrome launcher on the Caddy
network. The audit stack uses no host ports.

- **QUALITY-01.** Audit the cold SSR homepage over HTTPS with Lighthouse's
  default mobile profile. Require at least 98 in Performance and 100 in
  Accessibility, Best Practices, and SEO. The audit browser accepts Caddy's local
  certificate and ignores the halo's exact WebGL-context error on this GPU-less runner.
- Copy the HTML and JSON reports from the stopped audit container after any
  completed audit, including a failed score.

  ```sh
  mkdir -p dist/reports/landing-quality
  docker compose --env-file apps/landing-mf-host-ssr/.env.local -f apps/landing-mf-host-e2e/docker-compose.yml \
    --profile quality cp quality:/workspace/dist/reports/landing-quality/. \
    dist/reports/landing-quality/
  ```

## Check TypeScript

Run `npm exec -- nx run landing-mf-host-e2e:typecheck` to check the browser
specs, their helpers, and the Playwright configurations without emitting files.
Run `npm exec -- nx sync:check` to verify project-reference synchronization.

## Browser and snapshot policy

- Run `npm exec -- nx run landing-mf-host-e2e:e2e` to build and run the
  `landing-mf-host-ssr` image alongside desktop and mobile Chromium in Docker.
- Run `npm exec -- nx run landing-mf-host-e2e:e2e:analytics` for the GA and
  Sentry dry run. It uses an isolated Landing build and blocks external
  browser requests.
- Desktop and mobile Chromium run in the Linux container and use Linux image
  baselines. The initial loading tests request the original HTML shell from
  the same server.
- Copy browser reports and test output from the stopped Playwright container.

  ```sh
  mkdir -p dist/.playwright/apps/landing-mf-host-e2e
  docker compose --env-file apps/landing-mf-host-ssr/.env.local -f apps/landing-mf-host-e2e/docker-compose.yml \
    cp playwright:/workspace/dist/.playwright/apps/landing-mf-host-e2e/. \
    dist/.playwright/apps/landing-mf-host-e2e/
  ```

- After copying the reports, release the test network. Use the same
  `COMPOSE_PROJECT_NAME` that you used to start the stack.

  ```sh
  docker compose --env-file apps/landing-mf-host-ssr/.env.local -f apps/landing-mf-host-e2e/docker-compose.yml \
    --profile '*' down
  ```

- Run the shared landing journeys in desktop Chrome and mobile Chromium.
  Use the iPhone Safari suite as the reference for iOS-specific behavior.
- Device-specific gestures **MUST** run only where a person can perform them;
  the touchpad journey runs on desktop, and the peel drawer journey runs on
  iPhone 15 mode.
- The iPhone 15 Chromium project emulates viewport and touch capability.
  The separate `iphone-safari` project runs Apple Safari in Xcode Simulator.
- A changed image baseline **MUST NOT** be accepted without human approval.
  Show the old image, new image, and visual difference before asking. A failing
  image comparison stays failed until approval.
- New image baselines **MAY** be created for new journeys. Review their content
  before committing them.
- Open `/?testingMode=true` to enable deterministic behavior for predictable
  tests. Visual cases retain the CSS glow and progress marker while decorative
  WebGL and WebGPU canvases stay off.
- Hold animated logo and wordmark gradients at their first SVG frame with
  `freezeSvgAnimation` before image comparisons. Cases 01.13 and 01.14 check
  their real animation separately.
- Live GPU checks open `/` in headless Chromium with `--enable-gpu`. The
  Docker browser uses Mesa's software Vulkan driver for WebGPU. The checks
  retain the renderer and count native canvas frames while scrolling.
  Enabling WebGPU alone does not enable headless GPU compositing; a shader
  reporting ready is not enough to prove it continues rendering.
- The live GPU journey also checks shader compilation warnings. The
  [version-specific shader fix](../landing-mf-host/patches/README.md) preserves fragment UV
  inputs and unsigned noise rotation without disabling compiler diagnostics.
- Each significant phase **MUST** check browser console warnings and errors as
  well as visible, accessible results.

## iPhone Safari

**JSON Schema first-entry motion** starts at the hero and swipes into the
first feature. Short upward and downward swipes exercise Safari's toolbar.
The test compares the painted heading, documentation link and code preview
positions across the native video frames. It also runs against Nx serve when
`BASE_URL` points to the local preview. Use `FFMPEG_PATH` if FFmpeg is not on
the runner's path.

**JSON Schema progress after rotation** scrolls to the first feature section,
rotates to landscape, and captures the notice once it is visible in native
Safari. It then rotates back and swipes again. The progress ball returns to its
prior position and continues down the section with the next swipe.

**Mobile Safari regression journeys** start with the actual hero and Unified
UI controls. One tap on **Has warnings** reveals the first warning in the
TypeScript panel. **Show source** and **Hide source** each resize the warning
card in one step. In light mode, typing **Eve** keeps the search input and
results above the native keyboard. The light Playground menu keeps its footer
above the address bar and returns the wordmark to the status bar when closed.

Swipe up on the landing page and wait for it to stop scrolling. Scroll to
**Unified UI**, tap **Simplest pet store** and check that the conversion
background extends behind both Safari bars.

**TypeScript file card scrolling** opens 1Password from the hero, then switches
to GitHub from the menu for the GitHub case. Wait for the requested example’s
dialog and its own panel before checking the GitHub URL. The previous panel
remains mounted behind the conversion screen. Select **TypeScript** → **Show all**
and swipe up and down with varied distances, speeds, and pauses. The visible
cards keep their size and position within the list, and the total scroll range
stays constant as new files enter the viewport.

**GitHub declaration icons on iPhone Safari.** In TypeScript → Show all, scroll to
the three alert type aliases. Each icon is vertically centered on its own
`export type` row, including the alias whose definition continues on the next line.
Swiping across that alias scrolls the code while its icon stays visible and tappable
in the same gutter position. Both captures keep the wordmark in Safari's
status area.

After clearing shared and legacy theme preferences, reload Landing in iPhone
Safari. Check that the theme button says System and the menu selects System.
The JSON editor still scrolls horizontally by touch without drawing a scrollbar
across the code.

**Safari page zoom** uses a native two-finger pinch over the landing hero
and checks that the page stays at its initial scale throughout the gesture.
The same gesture in Playground zooms the graph without scaling the page.

**SAFARI-LANDING-NATIVE-SCROLL** — Swipe over the hero before and after a trip
through Playground. The page moves and Safari starts the gesture without
waiting for a cancelable page listener.

**iPhone Safari eases the install command into place as the hero scrolls** checks
that the command moves more gently at the start and end of its entrance and
returns to the same position when the scroll reverses.

**iOS Safari first view** opens the landing page in a fresh Safari session. It
checks that the landing fills the viewport and that the cookies card clears
the toolbar and lays out its controls in two rows. Accept all spans
the first row. Disable analytics and the exit link share the second row equally.
The cookie capture waits for the landing loading bar and hero entrance to finish.
After dismissing the card, the test checks equal horizontal spacing around
the hero buttons, then verifies that the hero copy keeps a stable height during its transition and the JSON Schema boundary follows page
scrolling in both directions. It then swipes to collapse Safari’s native
toolbar and captures the first code chapter covering the viewport. It scrolls to
`array-min-scalar.ts` and checks that the shorter caption keeps the preview
in the same position behind Safari’s toolbar. The CLI and foldering peels
also extend behind the collapsed toolbar. The test opens a code peel, then
checks the settled Playground chapter with the toolbar compact and after
a reverse swipe with the toolbar expanded.
In the open code drawer, the final line can scroll into view above the toolbar.

**iPhone Safari keeps the full landing scroll clear of its toolbar** checks the
hero, six feature chapters, ideology, and footer against Docker SSR. It checks
that the CSS gradient animates briefly with no canvas and moves on a touch
swipe. It checks the feature edges on the return trip with the toolbar expanded. A swipe over
the menu links scrolls the whole panel and reveals its footer with space above
the toolbar. The test checks that the last line or row is reachable in the
expanded JSON Schema, CLI, and foldering peels and that their backdrops
continue behind the status bar. It also checks that the GitHub search
pointer stays still when scrolling stops. It checks that the Data Engine and
IDE Plugins illustrations continue behind the toolbar on both passes, and
samples the native screenshot for a visible seam at the address bar.

The Unified UI and Ideology background check waits for alignment during the
Ideology capture and samples the same Unified UI position on entry and return.

The native menu regression dismisses both first-visit notices, opens and closes
the menu, then swipes both ways and checks that the page stays horizontally
aligned. The swipe journey verifies the drawer follows the finger from the
right edge, cancels a short slow drag, and completes a long drag or a short
flick in either direction. The opening flick also passes when Safari reports
the final position only at release. The phone overlay check verifies the close
button's coordinates, the adjacent Docs link, and the selected state of the icon-only
theme controls. It checks for seams at both Safari bars in every theme
and attaches the native iPhone Safari screenshots. The first-view
journey checks that both complete intro paragraphs cross-fade at the midpoint.

A separate first-visit journey scrolls to JSON Schema and CLI and
verifies the header padding is part of the hit target and opens each
drawer with one native header tap. The journey
uses a touch swipe at each chapter checkpoint. Separate native taps
verify that the closed preview shields its contents from pointer focus and has
no touch highlight. Mobile Chromium verifies the preview scales to 98%
from its bottom edge on press and opens at full size on release.

The orientation regression rotates the simulator with a portal open. It verifies
that the rotation screen spans the full landscape width, displays “Turn your
phone vertically”, and restores the original notice and landing page in portrait. Rotating from the
Data Engine section restores the scroll position after returning to portrait.

The mobile peel regressions open the JSON Schema example and scroll sideways to
confirm that the opaque line-number gutter masks the passing code. They switch
the foldering carousel from its tree to code and compare the preview and
expanded headers, including the CLI peel. A native header tap checks that
the title color and the first line’s padding stay the same in both states. Native taps at different positions
open all four JSON Schema examples, the terminal, and both foldering slides.
The transition recordings check intermediate backdrop opacity, stable row and
header size, the closed preview shadow, matching borders and backgrounds,
and continuous
coverage from the preview edge to behind the toolbar. Expanded code
starts immediately beneath its header and has no highlighted line. Mobile
Chromium also fits a short code drawer to its final line while the panel stays
flush with the bottom of the viewport.

The mobile story regression checks the stronger hero prompt fade and reaches
the midpoint of JSON Schema, CLI, and Foldering after equal 180svh scroll
intervals.

The search regression taps the GitHub search input to open the iOS keyboard.
It checks the page scale, width, horizontal alignment, and the scrim behind
Safari’s toolbar with the keyboard open. It then dismisses search and scrolls
back from the chapter. A second case
types `Event` with the native keyboard and scrolls a generated-code excerpt
horizontally. It checks that the line numbers and dividers stay inside the
translucent gutter while the code stays in its own scrollable column.
The 1Password graph case compares Safari’s status bar before and after
selecting ErrorResponse and captures the graph once the wordmark returns.
The unavailable Playground case checks that its recovery screen meets both
Safari bars and that Return to landing still works.

The footer regression swipes through the Unified UI reveal and ideology to
the footer. It checks for stalls during the swipes and confirms that the
CSS blob stops painting once the Unified UI background takes over.
Returning to the IDE chapter brings the blob back.

The Playground wordmark case opens JSON Schema from the hero and samples the
status-bar artwork before focus, after tapping the editor, while typing with
the full iOS keyboard, and after keyboard dismissal.
The landing menu check measures a 3.5rem gap above the theme choices. The two
search cases check the translucent panel and its join with the search field
on opening and while typing with the full iOS keyboard. The landing search
case also checks the magnifier's position during a native press.

Follow the [runner guide](../../runners/README.md#iphone-safari-on-the-mac-runner)
to set up the simulator and MobileCLI LaunchAgent once. When the runner is idle,
use the same bridge for a local run.

```sh
npm exec -- nx run landing-mf-host-e2e:e2e:iphone-safari
```

Docker serves SSR on loopback port 8104 by default. Set `LANDING_SSR_PORT`
when another local session is using that port. Mobilewright runs in Linux and
controls Safari on the Mac through Mobilecli.
[Mobilecli Web Inspector](https://github.com/mobile-next/mobilecli#webview-inspection-)

GitHub runs the same Nx target on the Mac's self-hosted Docker runner after
the PR security check. The `iphone-safari-e2e-artifacts` download includes
the HTML report, screenshots, and native recordings, including evidence from
failed tests. To exercise artifact upload locally, use the artifact-server
options in the [local workflow guide](../../.agents/skills/gh-act/SKILL.md).

Safari compares each full-device PNG with its Playwright baseline under the
spec’s `*.spec.ts-snapshots` folder. A missing or differing PNG fails the test
at capture. The HTML report shows the actual
screenshot and a diff when Playwright can generate one.
Add `--update-snapshots` (or `-u`) to the Nx command only when approving
changes to the baselines.

## Adding the next second-screen item

1. Add the next numbered `screen-02-item-<number>-<topic>.spec.ts`. Keep
   `02.01` for the JSON Schema item and its carousel examples.
2. Start at the top of the landing page and scroll to the next item. Check its
   heading and copy by role and name.
3. Check each significant state of the item. For a carousel, check every
   example with a named image; number images by screen, item, then example.
4. Run the same spec in both browser projects. Review proposed baseline changes
   with a human before updating them.
