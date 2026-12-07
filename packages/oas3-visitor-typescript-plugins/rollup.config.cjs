const createRollupConfig = require(
  '@codegena/infr-nx/rollup/create-unified-rollup-config.cjs',
);

module.exports = createRollupConfig({
  additionalAssetDirs: ['ajv-validators/templates', 'ajv-validators/examples'],
});
