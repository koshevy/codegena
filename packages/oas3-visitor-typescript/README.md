# OpenAPI 3.x to TypeScript 

| NPM Package name    |
|---------------------|
| `@codegena/oas3-visitor-typescript` |

Generate TypeScript declarations from JSON Schema and OpenAPI 3 schemas.
Built on `@codegena/oas3-core`, it handles schema types, references, and compositions.

## Try the CLI from a local checkout

From the repository root, run `npx nx run oas3-visitor-typescript:build-cli`,
then `npx oas3ts --version` to check the linked executable.

## Analyze a specification

Run `npx oas3ts analyze <schema>` to see how many TypeScript files and declarations
the specification produces, which files have the most incoming imports, and which
conversion warnings point back to the source. Analysis leaves your working directory
untouched.

```sh
npx oas3ts analyze github.json
npx oas3ts analyze github.json --inspect _common/basic-error.ts
npx oas3ts analyze github.json --inspect '_common/basic-error.ts::BasicError'
npx oas3ts analyze github.json --format json > report.json
npx oas3ts analyze github.json --serve-ui
```

Inspect a file to see its declarations, imports, and the files that import it.
Inspect a declaration by name or by `file.ts::Name` to see its source location,
what it references, and which declarations reference it. Add `--format json`
to either query for machine-readable output. The text summary previews the
first five diagnostics in a table with their source locations. Terminal tables
highlight titles, inspected files and declarations, and diagnostic severity.
Set `NO_COLOR=1` to disable colors. Piped tables default to plain text.
JSON includes every diagnostic in the selected report.

The CLI caches the graph in the system temporary directory. Subsequent queries
reuse it when the specification's SHA-256 checksum, source filename, and CLI
version match. An untitled schema can derive its root declaration name from
the filename. Run `npx oas3ts analyze github.json --clearCache` to discard
the cached graph for that specification and rebuild it before reporting.

**Explore the graph in a browser.** `--serve-ui` opens the Playground in your
default browser and prints a local URL you can open manually. It shows the generated files,
declarations and original schema from the CLI conversion. Press **Ctrl+C**
to stop the server. Its messages go to stderr, so `--format json` still
writes only the report to stdout.

The CLI writes the browser graph to `static/playground-mf-remote/tmp/<sha256>.json`
inside the installed package. This directory must be writable. Each server
binds to an available loopback port and exposes only its selected graph.
Local graphs are excluded from npm packages.

## Convert a schema to a graph

Pass a TypeScript visitor in the visitors array when the graph should contain
TypeScript declarations.

```ts
import { convertSourceToGraph } from '@codegena/graph-core/conversion';
import { TypescriptParserVisitor } from '@codegena/oas3-visitor-typescript';

const graph = await convertSourceToGraph(
  { sourceFileId, sourceText },
  [new TypescriptParserVisitor()],
);
```

See the [graph conversion examples](__examples__/README.md) for complete specifications.
