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

## Nx and minimatch

The workspace overrides minimatch to v11. The Nx 23.3.2 patch uses its
public matching API for project filters, release tags, and generator globs.
Run the workspace `apply-dependency-patches` target before invoking Nx Release
on a fresh install.
