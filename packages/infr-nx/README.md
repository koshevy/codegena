# Codegena NX Plugin

`@codegena/infr-nx` provides shared lint and packaging configuration
and TypeScript declarations.

The shared lint setup includes ESLint's CSS rules for `.css` files and a
Stylelint configuration for CSS in MUI/Emotion templates. UI libraries run both
checks through their existing Nx `lint` target.

Use `npm exec -- nx show project @codegena/infr-nx --json` to inspect its
targets, then run `npm exec -- nx build @codegena/infr-nx`,
`npm exec -- nx lint @codegena/infr-nx`, or
`npm exec -- nx test @codegena/infr-nx`.

The [Codegena Semgrep ruleset](semgrep/) contains the workspace’s custom rules.
CI loads every rule YAML file in that directory in one scan.

The test target also runs the Semgrep rule fixtures. It uses the local Semgrep CLI
or the workspace’s `codegena-pull-request-act:local` Docker image. Build the image
with `docker compose -f runners/docker-compose.yml build pull-request-act`.

## Package aliases

The `@codegena/infr-nx:build-alias` executor runs after the project's `build`.
Set `buildDirectory` to the built package directory and list the additional npm
package names in `aliases`. Each copy uses the same version as the original.

Run `npx nx run oas3-visitor-typescript:build-alias` to prepare
`@codegena/oapi3ts` in `dist/oapi3ts` and `oapi3codegen` in
`dist/oapi3codegen`. Each directory can be packed or published with npm.

Use `localAliases` for private npm workspace copies. For example,
`@scope/example` is created under `dist/@scope/example/` when the
original package builds directly into `dist/`.

## Nx and minimatch

The workspace overrides minimatch to v11. The Nx 23.3.2 patch uses its
public matching API for project filters, release tags, and generator globs.
Run the workspace `apply-dependency-patches` target before invoking Nx Release
on a fresh install.
