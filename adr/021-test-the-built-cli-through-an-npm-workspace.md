---
status: proposed
date: 2026-12-04
decision-makers: Codegena project maintainers
---

# Test the built CLI through an npm workspace

## 🎯 Problem

Before publishing `@codegena/oas3-typescript`, contributors need
to test its executable locally by running **`npx oas3ts`**, just as npm users do.

The Nx library’s TypeScript source lives in `./packages/oas3-typescript/`.
Its `package.json` declares `"oas3ts": "./cli.esm.js"` in the `bin` field.
Here `oas3ts` is the executable name and `./cli.esm.js` is the file npm
runs. The build writes that file to `./dist/oas3-typescript/`, so
linking the source directory alone leaves npm without the executable file.

Adding `./dist/oas3-typescript/` as a second npm workspace would
create a name conflict. Both `./packages/oas3-typescript/package.json`
and `./dist/oas3-typescript/package.json` set `name` to
`@codegena/oas3-typescript`. npm requires a distinct name for each workspace.

## 📦 Decision

Some users install `@codegena/oas3-typescript` under an older npm
name, such as `oapi3codegen` or `@codegena/oapi3ts`. To support those
**package aliases**, the library’s `build-alias` target copies the built
npm package and sets `name` in each copy’s `package.json` to the name
those users install.

For local testing, `build-alias` creates a copy in **`./dist/oas3ts/`**
with `"name": "oas3ts"` in its `package.json`. The root `package.json`
lists `dist/oas3ts` in `workspaces`. The library’s `build-cli` target
assembles the packages and their browser assets, then links the local CLI
with npm at the repository root. The Playground build enters this workflow
only during packaging. [Build dependency exception](002-keep-package-dependencies-one-directional.md#-cli-packaging-exception)

Running `npx oas3ts` starts the executable from `./dist/oas3ts/`.
[Contributor instructions](../CONTRIBUTING.md#try-the-built-cli-locally)

Using `npx oas3ts` tests npm’s executable lookup directly. A separate
`npm run oas3ts` command would require a script in the root `package.json`,
which the repository’s security policy forbids. [Code style rule 11](../CODE_STYLE.md#rule-11)

## 🧪 Test a built CLI plugin

The AJV plugin’s `build-alias` target creates the private
`@codegena-preview/oas3-typescript-plugin-ajv` package in
`dist/@codegena-preview/oas3-typescript-plugin-ajv/`. The root npm
workspace lists that directory. The `link-preview` target
builds and links both the CLI and the preview package. When
launched from the repository root, the CLI can load the AJV visitor from the preview package’s root export.

## 🤖 Guidance for AI assistants

When a developer says “I want to improve `npx oas3ts`,” treat that as a
request to change the behavior of the `@codegena/oas3-typescript`
Nx library. Make the change in its source under
[`packages/oas3-typescript/`](../packages/oas3-typescript/).
