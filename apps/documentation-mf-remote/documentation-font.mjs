import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);

export const golosFontStyles = require.resolve(
  '@codegena/ui-theme/assets/golos-text.css',
);

const golosFontName = 'golos-text-latin-400-normal';
const golosFontSource = join(dirname(golosFontStyles), `${golosFontName}.woff2`);

const golosFontHash = createHash('sha256')
  .update(readFileSync(golosFontSource))
  .digest('hex')
  .slice(0, 16);

export const golosFontAsset = `assets/fonts/${golosFontName}-${golosFontHash}.woff2`;

/**
 * Give the font preload and the bundled font declaration the same asset URL.
 */
export function configureGolosFont(config) {
  const fontRule = config.module?.rules?.find((rule) => (
    rule?.test instanceof RegExp && rule.test.test(golosFontSource)
  ));

  const fontLoaderOptions = fontRule?.use?.[0]?.options;
  const originalName = fontLoaderOptions?.name;

  if (typeof originalName !== 'string') {
    throw new TypeError('The documentation build is missing the font asset rule.');
  }

  fontLoaderOptions.name = (resourcePath) => (
    resourcePath === golosFontSource ? golosFontAsset : originalName
  );
}
