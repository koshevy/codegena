const createRollupConfig = require(
  '@codegena/infr-nx/rollup/create-unified-rollup-config.cjs',
);
const getUnifiedExternalPackages = require(
  '@codegena/infr-nx/rollup/get-unified-external-packages.cjs',
);
const { join } = require('node:path');

module.exports = createRollupConfig({
  entryPoints: {
    'github-invertocat-icon': 'icons/github-invertocat-icon/index.ts',
  },
  additionalAssetDirs: [],
  externalPackages: [
    '@codegena/ui-unified/assets/gantt.css',
    ...getUnifiedExternalPackages(join(__dirname, '../../')),
    '@codegena/ui-analytics/use-consent',
    '@codegena/ui-theme',
    '@monaco-editor/react',
    '@tanstack/highlight',
    'monaco-editor',
    'vite',
  ],
  buildLibsFromSource: false,
});
