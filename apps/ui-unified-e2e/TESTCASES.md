# Unified UI browser test cases

These cases exercise the shared controls in their own Storybook stories. The
Playground E2E project retains cross-panel workflows because those behaviors
belong to Playground. Add a case here before implementing a new shared-control
journey, then update its status after verification.

**Status:** ✅ Implemented · 🚧 Partial · 📝 Planned  
**Priority:** 🔴 P0 regression · 🟡 P1 main interaction · 🟢 P2 supporting state

## Menus

| ID | User-visible case | Status | Priority |
| --- | --- | --- | --- |
| MENU-01 | A positioned context menu opens with its heading, selectable action, and disabled item; selecting an action closes it. | ✅ Implemented | 🟡 P1 |
| MENU-02 | Open the theme menu by keyboard in System, Light, and Dark states; verify the selected choice and restored focus on Escape. | ✅ Implemented | 🟡 P1 |

## Panels and icons

| ID | User-visible case | Status | Priority |
| --- | --- | --- | --- |
| PANEL-01 | Left and right panel toggles expose distinct accessible names for open and closed states. | ✅ Implemented | 🟡 P1 |
| ICON-01 | Warning action keeps its accessible name and themed tooltip. | ✅ Implemented | 🟢 P2 |
| ICON-02 | Language glyphs show the selected language name in a themed tooltip. | 📝 Planned | 🟢 P2 |
| ICON-03 | Open folders retain a dark outline around their pale fill in both themes. | ✅ Implemented | 🟢 P2 |
| PANEL-02 | A file header presents the file or directory icon, name, and optional actions. | 📝 Planned | 🟢 P2 |
| PANEL-03 | A header can omit its visible title and icon while retaining a clear accessible name, summary, and actions. | ✅ Implemented | 🟡 P1 |

## Branding

- **BRAND-01 · Implemented · P1:** The shared site footer presents its
  grouped links, the version from `@codegena/oas3-core` and the animated wordmark
  in both themes.
  Consumer-supplied links retain their original destinations.

- **BRAND-02 · Implemented · P1:** The GitHub icon is a named repository link
  with a tooltip on keyboard focus.

- **BRAND-03 · Implemented · P1:** The preloader follows the selected size
  and glyph interval, cycles through CODEGENA, then starts again at C.

## Documentation

- **DOCS-01 · Implemented · P1:** Open a single illustration by keyboard and
  close it with Escape. Check its caption and restored focus.
- **DOCS-02 · Implemented · P1:** Cycle and select gallery images, then change
  slides in fullscreen. Check that captions and the configured image radius
  follow the fullscreen image.
- **DOCS-03 · Implemented · P1:** Expand FAQ answers by keyboard and pointer.
  Check that several answers stay open and that each one collapses on its own.
- **DOCS-04 · Implemented · P1:** Open a tab row that is wider than its container.
  Check that the first tab starts at the edge, that each arrow disappears when there
  is nothing more to scroll, and that a selected tab stays clear of the arrows.
- **DOCS-05 · Implemented · P1:** Open the comparison statuses. Check that each one
  shows its own icon with a text alternative.

## Feedback

| ID | User-visible case | Status | Priority |
| --- | --- | --- | --- |
| FEEDBACK-01 | A severity card shows its label and message separately from domain-specific warning details. | ✅ Implemented | 🟡 P1 |
| FEEDBACK-02 | The severity stripe uses the warning color in light and dark themes. | ✅ Implemented | 🔴 P0 |

## Code editors and scrolling

| ID | User-visible case | Status | Priority |
| --- | --- | --- | --- |
| EDITOR-01 | The editable JSON editor mounts with syntax highlighting, accepts text, and formats JSON using its local language worker. | ✅ Implemented | 🟡 P1 |
| EDITOR-02 | The generated code editor keeps its model when syntax becomes ready. | 📝 Planned | 🟡 P1 |
| EDITOR-03 | A line glyph is visible and clickable in editable and generated editors. The full editor opens in development without downloading the excluded inline-completion contribution. | ✅ Implemented | 🟡 P1 |
| EDITOR-04 | Pending generated code shimmers through the three theme colors in light and dark modes without changing its typography; ready and reduced-motion code have no shimmer. | ✅ Implemented | 🟡 P1 |
| EDITOR-05 | Generated TypeScript containing only a default-colored identifier also leaves its pending state when Monaco finishes initialization. | ✅ Implemented | 🔴 P0 |
| EDITOR-06 | Generated code blends from pending shimmer to syntax colors over 300 ms without changing its editor layout. | ✅ Implemented | 🟡 P1 |
| EDITOR-07 | Editable JSON stays pending until colored Monaco tokens appear and blends into syntax colors on initialization. | ✅ Implemented | 🔴 P0 |
| EDITOR-08 | The minimal editor highlights editable JSON with no Monaco network requests or workers. Light and dark modes preserve the same typography and padding. | ✅ Implemented | 🟡 P1 |
| SCROLL-01 | The themed area has vertical and horizontal overflow and responds to wheel scrolling. | ✅ Implemented | 🟢 P2 |
| SCROLL-02 | Scroll a themed area on a phone with its themed scrollbar initialized. | ✅ Implemented | 🟡 P1 |
| TOOLBAR-01 | Compare the selected and unselected toolbar buttons. A borderless group contains compact buttons with a shared foreground. The selected surface stays raised on hover, and an unselected button gains a translucent surface. | ✅ Implemented | 🟡 P1 |

## Under construction

| ID | User path | Status | Priority |
| --- | --- | --- | --- |
| CONSTRUCTION-01 | Read the warning in either theme, acknowledge it by keyboard, and reload with the dialog dismissed. | ✅ Implemented | 🟡 P1 |

## Cookies and privacy

| ID | User path | Status | Priority |
| --- | --- | --- | --- |
| COOKIES-01 | Choose Accept all or Disable analytics, observe the current choice, and reload with the notice open and no choice recorded. | ✅ Implemented | 🟡 P1 |
| COOKIES-02 | Follow the alternate destination without recording a choice. | ✅ Implemented | 🟡 P1 |
| COOKIES-03 | Open the story with an existing site choice and browser storage writes blocked, then accept without changing the site choice. | ✅ Implemented | 🟡 P1 |
| COOKIES-04 | Hover and press the filled and outlined actions in both themes, then move away to release them without selecting a choice. | ✅ Implemented | 🟡 P1 |
