import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  staticDirs: [
    'comprehensive.jsonc',
    'core-vocabulary-meta-schema.jsonc',
    'json-schema-from-internet-geometry.jsonc',
    'oas3-onepassword-connect.json',
  ].map((name) => ({
    from: fileURLToPath(import.meta.resolve(`@codegena/oas3-example-specs/${name}`)),
    to: `/fixtures/${name}`,
  })),
  addons: ['@storybook/addon-docs'],
  // Generate prop metadata outside Vite's per-module transform loop.
  features: { experimentalDocgenServer: true },
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  docs: {
    defaultName: 'README',
  },
  viteFinal: (viteConfig) => mergeConfig(viteConfig, {
    optimizeDeps: {
      include: ['@codegena/oas3-visitor-typescript'],
    },
    resolve: {
      alias: {
        '@codegena/oas3-visitor-typescript': fileURLToPath(new URL(
          '../../oas3-visitor-typescript/src/index.ts',
          import.meta.url,
        )),
      },
      tsconfigPaths: true,
    },
  }),
};

export default config;
