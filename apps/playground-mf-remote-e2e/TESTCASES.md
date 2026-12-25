# Playground remote browser cases

**Status:** 🟢 Implemented · 🟡 Planned · 🔴 Blocked  
**Priority:** 🔴 P0 Critical · 🟡 P1 Important · 🟢 P2 Additional

Run `npm exec -- nx run playground-mf-remote-e2e:e2e`. Cases run headlessly on
desktop Chrome and iPhone 15, with independent browser contexts and no retries.

| Case | Priority | Status | User path and expected result |
| --- | --- | --- | --- |
| 01 | 🔴 P0 | 🟢 Implemented | Open the 1Password URL and search for ApiRequest. Results come from PWA, the page fits the viewport, and there are no example links. |
| 02 | 🔴 P0 | 🟢 Implemented | Open the root URL on a slow connection. The conversion placeholder gives way to the Account specification. Both states omit the example bar. |
| 03 | 🔴 P0 | 🟢 Implemented | Open a route whose specUrl points to another origin. Show an error and do not load the foreign specification. |
| 04 | 🔴 P0 | 🟢 Implemented | Run the CLI web graph with the AJV preview plugin where the OS cannot launch a browser. Load the result in the legacy snapshot shape without a filename. Open the printed URL, verify that the one-line input appears indented in the source editor, find a declaration, then reload, find its validator, and use its source glyph to reveal the schema line. The graph has no example bar. |
| 05 | 🟡 P1 | 🟢 Implemented | Open the root Playground. It serves the shared Codegena favicon, and the desktop wordmark links to Codegena. The compact toolbar displays the panel switcher. |
| 06 | 🔴 P0 | 🟢 Implemented | Open the Glide OpenAPI URL through the CLI web graph with the AJV plugin, expand `./jobs`, and select `jobs/index.ts`. The file displays the Barrel file label and both type re-exports. Search finds the generated path parameter validator. |
| 07 | 🔴 P0 | 🟢 Implemented | Convert a same-origin YAML URL and open its source on desktop and mobile. The editor displays the YAML text and its source controls. |
| 08 | 🔴 P0 | 🟢 Implemented | Open a packaged CLI graph generated from YAML. Its filename selects the YAML editor, and the declaration glyph appears on the original source line. |

The landing's [embedded journeys](../../apps/landing-mf-host-e2e/TESTCASES.md)
also check shared appearance during conversion, host navigation, and switching
examples through the landing menu. They also verify that leaving a pending
conversion cancels that specific job.
