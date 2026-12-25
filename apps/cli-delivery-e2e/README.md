# Package publication E2E

The Linux and Windows consumers run the published CLI on Node 22 with npm 11.
Run the suite with Docker Compose and access to npmjs.

```sh
npm exec -- nx run cli-delivery-e2e:e2e
```

Nx builds the packages and Playground specifications. Jest starts Compose
with a fresh Verdaccio registry on a private network. The Docker build applies
the E2E prerelease version to the copied manifests, keeping the local build
outputs available to other Nx targets. The workspace container publishes the
packages under the `e2e` tag. Linux suites share the registry and CLI
installation. Verdaccio accepts anonymous publishes for `@codegena/*` on the
private network and proxies other packages to npmjs.
Nx loads the Docker settings from `.env.local`. For direct Compose commands,
use `docker compose --env-file .env.local` from this project directory.
The workspace image installs and verifies the pinned Linux compilers at build
time, including the TypeScript 7 native binary.

The Windows smoke test is opt-in. It uses the same Verdaccio registry and
requires Docker support for `linux/amd64`.

```sh
npm exec -- nx run cli-delivery-e2e:e2e --dontSkipTestsForWindows=true --testNamePattern=PUB-02
```

## Cases

- **PUB-01** runs each import form against GitHub REST, 1Password Connect,
  and Petstore. The [consumer templates](docker-files/consumers) follow the
  same order as the tests.

  1. Root module namespace import.
  2. Root default import of the document namespace.
  3. Subpath default import rejected.
  4. Named imports from a subpath barrel and an individual declaration file.
  5. Named import with an alias from the root.
  6. Types re-exported through the root document's `Lib` namespace.

  The published CLI converts each specification once. TypeScript 5.9.3,
  6.0.3, and 7.0.2 check every form. Supported imports accept valid mock
  data and reject invalid assignments. The GitHub and 1Password cases also verify
  the root namespace and operation type exports. The 1Password subpath case checks
  the vault list response with implicit and explicit JSON media types.

- **PUB-02** runs Windows Node.js under Wine, converts 1Password Connect with
  the published CLI, and compiles and runs the strict consumer on TypeScript 6.0.3.
  Docker installs the pinned compiler at build time. Windows Node.js runs it directly.
  Suite setup installs the published CLI and AJV plugin once in the Windows
  workspace. The second Windows case generates Petstore guards, compiles a
  strict consumer and runs it against valid and invalid request bodies.

- **PUB-03** checks that all three npm executable names print only the version from the
  installed package’s `package.json`. [Version tests](src/version.spec.ts)
- **PUB-04** checks the greeting, copyable Glide example, commands, and options
  in `npx oas3ts --help`. The example uses color when enabled and appears only in
  root help. Running `oas3ts` without arguments shows the same help, suggests a
  command, and exits with code 1. An unknown command shows root help on stderr,
  and a missing schema shows help for the selected command.
  [Help tests](src/help.spec.ts)
- **PUB-05** checks the required schema, verifies that `--schemaFilePath`
  produces separate files by default, and compares explicit single-file
  output with the installed npm API. [Conversion tests](src/convert.spec.ts)
- **PUB-06** checks the exported JSON graph, DOT relationships, cache reuse and
  recovery, and errors for invalid CLI input. A single-line HTTP schema checks
  declaration and warning locations in the formatted web source. The web checks open the browser
  URL, fetch the graph, and interrupt `npx` and its child together. Both SIGINT
  and SIGTERM must stop the HTTP server, print one farewell in normal mode, and
  leave stderr empty in silent mode. [Graph tests](src/graph.spec.ts)

- **PUB-07** compares `convert` and `graph` output from local files, HTTP and HTTPS.
  It follows redirects, requests a specific revision and checks HTTP errors. [Schema URL tests](src/schema-url.spec.ts)

- **PUB-08** installs the published AJV validators plugin and checks that it
  exposes only the package root. It converts the shared Petstore, 1Password
  Connect, Glide, GitHub, and comprehensive specifications.
  TypeScript consumers assign mock data, use guards to narrow unknown values,
  reject invalid values at runtime, and check compiler diagnostics for bad
  assignments and selectors. OpenAPI cases cover models, request and response
  bodies, query and path parameters, status or media selectors, and headers
  where declared. The exported graphs connect guard, type, and model files.
  [AJV validator tests](src/plugins/oas3-typescript-plugin-ajv.spec.ts)

- **PUB-09** installs the staged validators under the preview npm package
  alias. It fetches the live Glide specification from GitHub for both
  `graph --format=web` and `convert`. The graph case checks the served
  Playground and verifies that its graph contains a Glide validator.
  Conversion checks the separate files written to `./generated` by default,
  and the combined declarations and validators produced with `--mode=singleFile`
  in a custom directory selected with `-o`.
  [Live Glide preview tests](src/plugins/preview-ajv-validators.spec.ts)

- **PUB-10** converts YAML schemas with aliases, merges, and local references.
  It checks folded schema descriptions and unquoted OpenAPI response codes, and serves
  HTTP YAML in graph mode with declaration and warning positions in the original
  source. OpenAPI declarations link to the YAML parameter and response keys.
  Malformed YAML and cyclic aliases report their source locations.
  [YAML tests](src/yaml.spec.ts) · [AJV guard generation](src/plugins/oas3-typescript-plugin-ajv.spec.ts)

- **PUB-11** converts the OpenAPI discriminator fixture with the published CLI.
  A strict TypeScript consumer assigns both response variants and narrows them
  by `kind`. A separate consumer pairs each tag with the other variant’s
  fields and reads those fields after narrowing. The test checks all four
  compiler diagnostics. [Discriminator tests](src/convert.spec.ts)

Jest removes its containers and registry storage unless you pass
`--skipShootDownVirtualFs=true`. Run
`npm exec -- nx run cli-delivery-e2e:docker-compose-build` to build the
images without running the test.
