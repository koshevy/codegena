import { BundleWarmupPlugin } from '@codegena/pwa/rspack';
import {
  NxModuleFederationPlugin,
} from '@nx/module-federation/rspack';
import { NxAppRspackPlugin } from '@nx/rspack/app-plugin.js';
import { NxReactRspackPlugin } from '@nx/rspack/react-plugin.js';
import type { Configuration } from '@rspack/core';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

import { browserServicesConfig } from './browser-services.config';
import bundleWarmupConfig from './bundle-warmup';
import config from './module-federation.config';
import { resetStylesheetUrlPlugin } from './reset-stylesheet.config';

export default async function createLandingConfig(
  env: Record<string, unknown> = {},
): Promise<Configuration[]> {
  const {
    CopyRspackPlugin,
    DefinePlugin,
    HtmlRspackPlugin,
  } = await import('@rspack/core');

  const buildId = process.env['CODEGENA_BUILD_ID']
    ?? process.env['NX_TASK_HASH']
    ?? randomUUID();

  const isProduction = !env['RSPACK_SERVE'];
  const mode = isProduction ? 'production' : 'development';
  const pageTemplate = './src/index.html';
  const landingBrowserOutput = process.env['LANDING_BROWSER_OUTPUT'] ?? 'landing-mf-host';
  const landingOutputPath = join(__dirname, '../../dist/apps', landingBrowserOutput);
  const servicesOutputPath = `${landingOutputPath}-services`;

  const playgroundMetadata = {
    title: 'Codegena Playground — Explore OpenAPI and TypeScript',
    description: [
      'Explore an OpenAPI specification and its generated TypeScript in your browser.',
      'Search declarations, follow imports and inspect conversion warnings.',
    ].join(' '),
    siteUrl: 'https://codegena.dev/playground',
  };

  const configRequire = createRequire(__filename);
  const faviconPath = configRequire.resolve(
    '@codegena/ui-unified/assets/codegena-favicon.svg',
  );

  const contoursPath = configRequire.resolve(
    '@codegena/ui-unified/assets/hero-contours.svg',
  );

  const resetStylesPath = configRequire.resolve('@codegena/ui-theme/assets/reset.css');

  // Hono serves hosted Docs directly. Only the standalone SPA loads the remote.
  const shouldEmbedDocs = !isProduction
    || process.env['NX_TASK_TARGET_CONFIGURATION'] === 'standalone';

  const documentationAssets = shouldEmbedDocs
    ? [{
        from: join(__dirname, '../../dist/apps/documentation-mf-remote/standalone'),
        to: 'documentation-remote',
        globOptions: { ignore: ['**/*.html', '**/sitemap.xml', '**/llms.txt'] },
        info: { minimized: true },
      }]
    : [];

  const warmupOptions = {
    buildId,
    chunkGroups: bundleWarmupConfig.chunkGroups,
    manifestPath: bundleWarmupConfig.manifestPath,
    remotePath: bundleWarmupConfig.remotePath,
  };
  const warmupPlugins = isProduction
    ? [new BundleWarmupPlugin(warmupOptions)]
    : [];

  const landingConfig: Configuration = {
    name: 'landing',
    dependencies: ['browser-services'],
    mode,
    // rspack-cli dev mode defaults this on; it breaks module federation.
    lazyCompilation: false,
    output: {
      path: landingOutputPath,
      publicPath: '/',
    },
    devServer: {
      client: {
        overlay: { errors: true, warnings: false },
      },
      port: 8102,
      historyApiFallback: {
        index: '/index.html',
        disableDotRule: true,
        htmlAcceptHeaders: ['text/html', 'application/xhtml+xml'],
      },
    },
    plugins: [
      new DefinePlugin({
        CODEGENA_BUILD_ID: JSON.stringify(buildId),
        CODEGENA_SENTRY_DSN: JSON.stringify(process.env['SENTRY_DSN'] ?? ''),
        CODEGENA_GA_MEASUREMENT_ID: JSON.stringify(
          process.env['GA_MEASUREMENT_ID'] ?? '',
        ),
      }),
      new NxAppRspackPlugin({
        cache: false,
        mode,
        tsConfig: './tsconfig.app.json',
        main: './src/main.ts',
        index: pageTemplate,
        templateParameters: {
          page: 'landing',
          title: 'Codegena — OpenAPI and JSON Schema to TypeScript Generator',
          description: [
            'Generate TypeScript types from OpenAPI 3 and JSON Schema.',
            'Add AJV validators with a plugin and explore files, dependencies',
            'and diagnostics in the Playground.',
          ].join(' '),
          siteUrl: 'https://codegena.dev/',
          imageUrl: 'https://codegena.dev/assets/og-image.png',
          imageAlt: 'Codegena logo above “OpenAPI & JSON Schema → TypeScript”',
        },
        baseHref: '',
        assets: ['./src/assets'],
        styles: [],
        outputHashing: isProduction ? 'all' : 'none',
        optimization: isProduction,
      }),
      ...['playground', 'playground-session'].map((page) => new HtmlRspackPlugin({
        filename: `${page}.html`,
        template: pageTemplate,
        templateParameters: { ...playgroundMetadata, page },
      })),
      new NxReactRspackPlugin({ reactRefresh: !isProduction }),
      new CopyRspackPlugin({
        patterns: [
          {
            from: faviconPath,
            to: 'assets/codegena-favicon.svg',
          },
          {
            from: contoursPath,
            to: 'assets/hero-contours.svg',
          },
          {
            from: dirname(resetStylesPath),
            to: 'assets/ui-theme',
            globOptions: { ignore: ['**/reset.css'] },
          },
          {
            from: resetStylesPath,
            to: 'assets/ui-theme/[name].[contenthash:16][ext]',
          },
          { from: './src/manifest.webmanifest', to: 'manifest.webmanifest' },
          { from: './src/robots.txt', to: 'robots.txt' },
          { from: './src/BingSiteAuth.xml', to: 'BingSiteAuth.xml' },
          // Standalone Landing serves this file directly. Hono redirects to Docs.
          {
            from: join(__dirname, '../documentation-mf-remote/docs/assets/llms.txt'),
            to: 'llms.txt',
          },
          {
            from: servicesOutputPath,
            to: '.',
            info: { minimized: true },
          },
          {
            from: join(__dirname, '../../dist/apps/playground-mf-remote'),
            to: 'playground-remote',
            globOptions: {
              ignore: [
                '**/index.html',
                '**/monaco/**',
                '**/specifications/**',
                '**/service-worker*',
                '**/graph-search-api.js',
                '**/specification-*',
                '**/services/**',
              ],
            },
            info: { minimized: true },
          },
          {
            from: join(__dirname, '../../dist/apps/playground-mf-remote-services'),
            to: '.',
            globOptions: { ignore: ['**/service-worker*', '**/graph-search-api.js'] },
            info: { minimized: true },
          },
          {
            from: join(__dirname, '../../dist/apps/playground-mf-remote/monaco'),
            to: 'monaco',
            info: { minimized: true },
          },
          {
            from: join(__dirname, '../../dist/apps/playground-mf-remote/specifications'),
            to: 'specifications',
          },
          ...documentationAssets,
        ],
      }),
      resetStylesheetUrlPlugin,
      ...warmupPlugins,
      new NxModuleFederationPlugin({ config }, {
        dts: false,
        shareStrategy: 'loaded-first',
      }),
    ],
  };

  return [
    landingConfig,
    {
      ...browserServicesConfig,
      mode,
      output: { ...browserServicesConfig.output, path: servicesOutputPath },
    },
  ];
}
