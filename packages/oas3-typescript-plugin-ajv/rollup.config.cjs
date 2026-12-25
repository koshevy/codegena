const createRollupConfig = require(
  '@codegena/infr-nx/rollup/create-unified-rollup-config.cjs',
);

module.exports = createRollupConfig({
  rootExportOnly: true,
  additionalAssetDirs: ['src/templates', 'examples'],
});
