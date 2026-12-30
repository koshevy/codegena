![Codegena v4: most powerful OpenAPI to TypeScript generator](https://raw.githubusercontent.com/koshevy/codegena/codegena-4.x/assets/readme/codegena-hero.png)

# Most powerful OpenAPI to TypeScript generator

Turn your OpenAPI 3 and JSON Schema specs into TypeScript code you'd actually
want to read.

<p align="center">
  <a href="https://codegena.dev"><b>🌐 Site</b></a> •
  <a href="https://codegena.dev/docs"><b>📘 Documentation</b></a> •
  <a href="https://codegena.dev/docs/overview/comparisons"><b>⚖️ Comparisons</b></a> •
  <a href="https://codegena.dev/docs/roadmap-and-status"><b>🗺️ Roadmap and status</b></a> •
  <a href="https://codegena.dev/docs/overview/why"><b>💡 Why Codegena</b></a>
</p>

> ℹ️ **Note.** This package is a part of the [Codegena](https://codegena.dev/docs)
> project, which is now in its stabilisation period. See how Codegena compares
> with other generators in [Comparisons](https://codegena.dev/docs/overview/comparisons),
> and what is coming next in [Roadmap and status](https://codegena.dev/docs/roadmap-and-status).

> ℹ️ **Note.** The `@codegena/oapi3ts`, `oapi3codegen`, and `oas3ts` aliases for
> `@codegena/oas3-typescript` preserve compatibility with previously published
> packages under obsolete names and provide a shorter CLI command, `npx oas3ts`.

## Contents

- [Use with an AI assistant](#use-with-an-ai-assistant)
- [The fastest way](#the-fastest-way)
- [Install globally using npm](#install-globally-using-npm)
- [Use as a library](#use-as-a-library)
- [Plugins](#plugins)
- [What's next](#whats-next)

This guide shows you how to start using Codegena in **about two minutes of
reading**. Still deciding whether Codegena is right for you? Read
[Why Codegena?](https://codegena.dev/docs/overview/why), then look through the
[core features](https://codegena.dev/docs/core-features/overview) to see what
it can do in more depth.

## Use with an AI assistant

Codegena publishes an [`llms.txt`](https://codegena.dev/llms.txt) file for AI
assistants. Give it to Claude, Codex, Qwen or any other coding assistant and ask
for what you need:

```text
Read https://codegena.dev/llms.txt.
Use npx @codegena/oas3-typescript@latest to generate TypeScript for the 'onepassword-connect' example.
Also show graph in web UI and tell me how can I use Codegena to improve my productivity.
```

> ℹ️ **Note.** The site **codegena.dev** is new, and search engines may not
> index it yet. So mention `llms.txt` just for insurance.

## The fastest way

> ℹ️ **Note.** You need Node.js 22 or later and npm 11 or later. If you don't
> have them yet, [download Node.js](https://nodejs.org/en/download) for your OS.
> It includes npm.

You don't need to install Codegena itself. Run the CLI with `npx` and check that
it works:

```sh
npx @codegena/oas3-typescript@latest --help
```

Convert a specification to TypeScript. The schema can be a local path or an
HTTP(S) URL:

```sh
npx @codegena/oas3-typescript@latest convert "https://petstore3.swagger.io/api/v3/openapi.json"
```

The generated files land in `./generated`. Use `-o <directory>` to write them
somewhere else.

Open a local specification, here a YAML file, as a graph in the Playground:

```sh
npx @codegena/oas3-typescript@latest graph ./openapi.yaml --format=web
```

Read the [CLI guide](https://codegena.dev/docs/guide/cli) for all commands and
options.

## Install globally using npm

To get the `oas3ts` command without `npx`, install it globally with
[npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm):

```sh
npm i @codegena/oas3-typescript@latest -g
```

After installation, use the `oas3ts` executable directly with the same arguments.
To check which v4 release is currently available on npm, run:

```sh
npx @codegena/oas3-typescript@latest --version
```

## Use as a library

Call the generator from a build script or your own tool. Add the package to your
project:

```sh
npm i -D @codegena/oas3-typescript@latest
```

The `jsonSchemaToTypescript` function returns the generated files, and you
decide where to write them:

```ts
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

const files = await jsonSchemaToTypescript({
  srcFilePath: resolve('openapi.json'),
  mode: 'separateFiles',
});

for (const file of files) {
  const path = join('generated', file.fileName);

  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, await file.toString());
}
```

See the [TypeScript library guide](https://codegena.dev/docs/guide/typescript-library/learn-the-api)
for the full API.

## Plugins

Plugins add more output to the same generation, such as runtime validators.
Install them in your project:

```sh
npm i -D @codegena/oas3-typescript@latest @codegena/oas3-typescript-plugin-ajv@latest
```

With the CLI, pass plugins to `--plugins`. To use several, separate them with
commas:

```sh
npx @codegena/oas3-typescript@latest convert ./openapi.json \
  --plugins=@codegena/oas3-typescript-plugin-ajv
```

In code, pass plugin instances as the second argument:

```ts
import { resolve } from 'node:path';
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';
import AjvValidators from '@codegena/oas3-typescript-plugin-ajv';

const srcFilePath = resolve('openapi.json');

const files = await jsonSchemaToTypescript(
  { srcFilePath, mode: 'separateFiles' },
  [new AjvValidators({ sourceLocation: srcFilePath })],
);
```

The built-in TypeScript generator runs first, then each plugin in order. Browse
the available plugins in the
[plugins overview](https://codegena.dev/docs/guide/plugins/overview).

## What's next

You've seen the basics. Go deeper with these guides:

- [CLI](https://codegena.dev/docs/guide/cli) covers every command, option and
  output format.
- [UI Playground](https://codegena.dev/docs/guide/ui-playground/work-locally)
  shows how to explore generated files and their relations.
- [TypeScript library](https://codegena.dev/docs/guide/typescript-library/learn-the-api)
  explains the programmatic API.
- [Plugins](https://codegena.dev/docs/guide/plugins/overview) lists the
  extensions you can add to generation.
- [Why Codegena?](https://codegena.dev/docs/overview/why) explains the ideas
  behind the project.
