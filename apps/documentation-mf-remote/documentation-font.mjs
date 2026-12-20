import { readFileSync } from 'node:fs';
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

/**
 * Inline the existing font declarations for the standalone Docs first paint.
 */
export function blockingDocumentationFontCss(baseUrl) {
  return documentationFonts.map(({ asset, stylesheet }) => (
    readFileSync(require.resolve(`@codegena/ui-theme/assets/${stylesheet}`), 'utf8')
      .replace('font-display: swap', 'font-display: block')
      .replace(`url('./${asset}')`, `url('${baseUrl}assets/ui-theme/${asset}')`)
  )).join('\n');
}
