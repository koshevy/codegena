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
          if (id !== config.input.cli) return null;

          // Bundle the CLI and graph-core adapter together. Rollup links the
          // visitor's public API and greeting to the package's existing chunks.
          const result = await build({
            entryPoints: [id],
            bundle: true,
            platform: 'node',
            format: 'esm',
            target: 'node22',
            external: ['@codegena/oas3-*', 'yargs'],
            write: false,
            metafile: true,
            sourcemap: 'inline',
          });

          Object.keys(result.metafile.inputs).forEach((input) => {
            this.addWatchFile(resolve(input));
          });

          return result.outputFiles[0].text;
        },
        generateBundle() {
          // The executable is a side-effect entry with no public exports.
          this.emitFile({
            type: 'asset',
            fileName: 'cli/index.d.ts',
            source: 'export {};\n',
          });
        },
        async writeBundle({ dir }, files) {
          if (files['cli.esm.js']) await chmod(join(dir, 'cli.esm.js'), 0o755);
        },
      },
      resolveCoreForCliPlugin,
      ...config.plugins,
    ],
  };
}

module.exports = bundleCliDependencies;
