import { ModuleFederationPlugin } from '@module-federation/enhanced/rspack';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { merge } from 'webpack-merge';

import { documentationFontFiles } from './documentation-font.mjs';
import federationConfig from './module-federation.config.js';

export const documentationFaviconAsset = 'assets/codegena-favicon.svg';
export const documentationStartupAsset = 'assets/js/startup.docs.js';

const require = createRequire(import.meta.url);
const { peerDependencies } = require('./package.json');
const docusaurusRequire = createRequire(require.resolve('@docusaurus/core/package.json'));
const HtmlWebpackPlugin = docusaurusRequire('html-webpack-plugin');

function getDevelopmentPort() {
  const { values } = parseArgs({
    options: { port: { type: 'string', short: 'p' } },
    allowPositionals: true,
    strict: false,
  });

  return Number(values.port ?? 8103);
}

export function configureDocumentationRspack(
  config,
  isServer,
  siteDir,
  currentBundler,
  isHosted,
) {
  const { publicPath: standalonePublicPath } = config.output;

  const extension = createDocumentationRspackConfig(
    siteDir, isServer, currentBundler, isHosted,
  );

  Object.assign(config, merge(config, extension));

  const cache = config.experiments?.cache;

  if (cache?.type === 'persistent') {
    // Only the standalone client contains Module Federation dependencies.
    const variant = isHosted ? 'hosted' : 'standalone';

    cache.version = `${cache.version}-${variant}`;
    cache.buildDependencies = [
      ...(cache.buildDependencies ?? []),
      resolve(siteDir, 'documentation-root-class.mjs'),
      resolve(siteDir, 'scope-documentation-css.mjs'),
      resolve(siteDir, 'patches/react-loadable+6.0.0.patch'),
      resolve(siteDir, 'patches/@docusaurus+theme-classic+3.10.2.patch'),
    ];
  }

  config.plugins?.forEach((plugin) => {
    if (!(plugin instanceof HtmlWebpackPlugin)) {
      return;
    }

    plugin.options.excludeChunks = ['documentation_mf_remote'];
    plugin.options.publicPath = standalonePublicPath;
  });
}

export function createDocumentationRspackConfig(
  siteDir, isServer, currentBundler, isHosted,
) {
  const resolveOptions = {
    tsConfig: { configFile: resolve(siteDir, 'tsconfig.app.json') },
  };

  const analyticsEnvironment = new currentBundler.instance.DefinePlugin({
    CODEGENA_GA_MEASUREMENT_ID: JSON.stringify(process.env['GA_MEASUREMENT_ID'] ?? ''),
  });

  if (isServer) {
    return {
      resolve: resolveOptions,
      plugins: [analyticsEnvironment],
    };
  }

  // The parser-blocking startup script must run before the federation runtime.
  const startup = {
    apply(compiler) {
      const name = 'DocumentationStartup';

      compiler.hooks.make.tapAsync(name, (compilation, done) => {
        const entry = new compiler.rspack.EntryPlugin(
          siteDir,
          './src/main.ts',
          { name: 'docs-startup', runtime: false },
        );

        const child = compilation.createChildCompiler(
          name,
          { filename: documentationStartupAsset },
          [entry],
        );

        child.runAsChild((error, _entries, result) => {
          if (result) {
            compilation.fileDependencies.addAll(result.fileDependencies);
            compilation.contextDependencies.addAll(result.contextDependencies);
            compilation.missingDependencies.addAll(result.missingDependencies);
          }

          done(error ?? result?.errors[0]);
        });
      });
    },
  };

  const plugins = [
    analyticsEnvironment,
    new currentBundler.instance.CopyRspackPlugin({
      patterns: [
        ...documentationFontFiles,
        {
          from: require.resolve('@codegena/ui-unified/assets/codegena-favicon.svg'),
          to: documentationFaviconAsset,
        },
      ],
    }),
    startup,
  ];

  if (isHosted) {
    return { resolve: resolveOptions, plugins };
  }

  return {
    output: { uniqueName: 'documentation_mf_remote', publicPath: 'auto' },
    devServer: {
      client: {
        webSocketURL: { hostname: '127.0.0.1', port: getDevelopmentPort() },
      },
    },
    resolve: resolveOptions,
    optimization: {
      runtimeChunk: false,
      splitChunks: { cacheGroups: { common: false } },
    },
    plugins: [
      ...plugins,
      new currentBundler.instance.ProvidePlugin({
        'window.docusaurus': [
          require.resolve('@docusaurus/core/lib/client/docusaurus'),
          'default',
        ],
      }),
      new ModuleFederationPlugin({
        ...federationConfig,
        // Keep Docusaurus's CSS in the entry while shared modules initialize.
        experiments: { asyncStartup: true },
        library: { type: 'window', name: 'documentation_mf_remote' },
        filename: 'remoteEntry.js',
        shared: {
          '@codegena/ui-analytics': { singleton: true },
          '@codegena/util-dev-mode': { singleton: true },
          // A chart helper lists its test React in devDependencies only.
          'react': { singleton: true, requiredVersion: peerDependencies.react },
          'react-dom': { singleton: true },
          'react/jsx-runtime': { singleton: true, requiredVersion: false },
          'react/jsx-dev-runtime': { singleton: true, requiredVersion: false },
          '@emotion/react': { singleton: true },
          '@emotion/styled': { singleton: true },
        },
        // Workspace types resolve from source without a federation type-reload broker.
        dev: false,
        dts: {
          consumeTypes: false,
          generateTypes: {
            tsConfigPath: resolve(siteDir, 'tsconfig.app.json'),
            outputDir: resolve(
              siteDir, '../../dist/apps/documentation-mf-remote/standalone',
            ),
            deleteTypesFolder: true,
            abortOnError: true,
          },
        },
      }),
    ],
  };
}
