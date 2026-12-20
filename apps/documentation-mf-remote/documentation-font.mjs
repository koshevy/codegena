import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export const documentationFonts = [
  {
    stylesheet: 'golos-text.css',
    asset: 'golos-text-variable.woff2',
    license: 'golos-text-LICENSE.txt',
  },
  {
    stylesheet: 'roboto.css',
    asset: 'roboto-latin-variable.woff2',
    license: 'roboto-LICENSE.txt',
  },
];

export const documentationFontFiles = documentationFonts
  .flatMap(({ asset, license, stylesheet }) => [asset, license, stylesheet])
  .map((file) => ({
    from: require.resolve(`@codegena/ui-theme/assets/${file}`),
    to: `assets/ui-theme/${file}`,
  }));
