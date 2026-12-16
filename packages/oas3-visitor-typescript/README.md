# OpenAPI 3.x to TypeScript 

| NPM Package name    |
|---------------------|
| `@codegena/oas3-visitor-typescript` |

Generate TypeScript declarations from JSON Schema and OpenAPI 3 schemas.
Built on `@codegena/oas3-core`, it handles schema types, references, and compositions.

## Try the CLI from a local checkout

From the repository root, run `npx nx run oas3-visitor-typescript:build-cli`,
then `npx oas3ts --version` to check the linked executable.

## Convert a specification to TypeScript

```sh
npx oas3ts convert schema.json
```

Both `convert` and `graph` accept a local path or an HTTP or HTTPS URL to a JSON
Schema or OpenAPI specification. Quote URLs that contain query parameters.
`convert` writes separate files to `./generated` by default. Use
`--mode=singleFile` to combine declarations into `types.ts`, or `-o` to choose
another directory. You can also pass the input through `--schemaFilePath`.

## Add parser visitors

Install each plugin in the project where you run `oas3ts`. Pass npm package names,
package entrypoints or local files to `--plugins`, separated by commas. A path that
starts with `./`, `../` or `/` is a local file; a relative path is resolved from the
current working directory. Both `convert` and `graph` run the built-in TypeScript
visitor first, followed by the plugins in order. A plugin must default-export a
class that implements `UltimateParserVisitor`. The CLI
passes `{ sourceLocation }` to its constructor. Graphs with plugins are rebuilt on
each run so a changed plugin takes effect immediately.

```sh
npm install @codegena/oas3-visitor-typescript-plugins
npx oas3ts graph https://petstore3.swagger.io/api/v3/openapi.json --plugins=@codegena/oas3-visitor-typescript-plugins/ajv-validators
```

## Explore a specification graph

`npx oas3ts graph <schema>` writes graph-core’s JSON to stdout. The `nodes` array
contains generated files and declarations with their TypeScript source. The
`edges` array records imports, references and directory membership. Conversion
diagnostics and their source locations are in `logs`.

```sh
npx oas3ts graph github.json --silent=true > github.graph.json
npx oas3ts graph "https://petstore3.swagger.io/api/v3/openapi.json" --format=web
npx oas3ts graph account.jsonc --format=graphviz | dot -Tsvg -o account.svg
```

**JSON** is the default. **Web** opens the graph in the local Playground and
prints its URL. The source editor displays indented JSON and JSONC, with
declaration links and warnings pointing to the displayed lines. Press Ctrl+C to stop the server. **Graphviz** writes directed
DOT, including file-to-declaration links. The last example uses Graphviz’s
`dot` executable to render the SVG.

The global `--silent` option defaults to `false`. Set it to `true` to hide
greetings, progress and server messages. Errors still go to stderr. Graph JSON
and DOT go to stdout in either mode.

The CLI reuses the converted graph from the system temporary directory when the
specification checksum, filename and CLI version match. Web mode serves the
selected graph from `static/playground-mf-remote/tmp/<sha256>.json` inside the
installed package. This directory must be writable. Local graphs are excluded
from npm packages.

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

## Change generated files

`jsonSchemaToTypescript` returns one group per generated file. A group's
`toString()` prints the `sourceFile` it holds when called, so you can assign a
transformed TypeScript `SourceFile` to `group.sourceFile` and print it with
Codegena's formatting. Use `printTypescriptSourceFile(sourceFile)` to print a
source file you build yourself in the same style.
