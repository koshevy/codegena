const resolveCoreForCliPlugin = require(
  '@codegena/oas3-core/rollup/resolve-oas3-core-for-cli-plugin.cjs',
);
const { build } = require('esbuild');
const { chmod } = require('node:fs/promises');
const { join, resolve } = require('node:path');

const oas3CorePackageName = '@codegena/oas3-core/';

function bundleCliDependencies(config) {
  return {
    ...config,
    // recheck resolves its synchronous backend at runtime.
    external: (source) => (
      source === 'recheck'
      || (
        !source.startsWith(oas3CorePackageName)
        && source !== 'lodash'
        && !source.startsWith('lodash/')
        && source !== 'prettier-plugin-jsdoc'
        && source !== 'prettier/parser-typescript'
        && source !== 'prettier/standalone'
        && source !== 'regexp-tree'
        && config.external(source)
      )
    ),
    plugins: [
      {
        name: 'bundle-oas3ts-cli',
        async load(id) {
          if (id !== config.input.cli) {
            return null;
          }

          const result = await build({
            entryPoints: [id],
            bundle: true,
            platform: 'node',
            format: 'esm',
            target: 'node22',
            // The local alias resolves graph-core to its TypeScript workspace.
            // Bundle it so Node can run the same binary locally and after installation.
            external: ['@codegena/oas3-*', 'jsonc-parser', 'open', 'yargs'],
            write: false,
            metafile: true,
            sourcemap: 'inline',
          });

          Object.keys(result.metafile.inputs).forEach((input) => {
            this.addWatchFile(resolve(input));
          });

          return result.outputFiles[0].text;
        },
        async writeBundle({ dir }, files) {
          if (files['cli.esm.js']) {
            await chmod(join(dir, 'cli.esm.js'), 0o755);
          }
        },
      },
      resolveCoreForCliPlugin,
      ...config.plugins,
    ],
  };
}

module.exports = bundleCliDependencies;
