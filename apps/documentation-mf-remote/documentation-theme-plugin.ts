import canvasColors from '@codegena/ui-theme/assets/canvas-colors.json';
import type { LoadContext, Plugin } from '@docusaurus/types';
import { dirname, join, relative, resolve, sep } from 'node:path';

import { documentationFonts } from './documentation-font.mjs';
import { documentationRootClassName } from './documentation-root-class.mjs';

const pluginName = 'codegena-documentation-theme';

// language=postcss
const startupBackgroundCss = `
  @scope (html:not(:has(.${documentationRootClassName}))) {
    :scope {
      background-color: light-dark(${canvasColors.light}, ${canvasColors.dark});
      color-scheme: light dark;
    }

    :scope[data-theme='light'] { color-scheme: light; }
    :scope[data-theme='dark'] { color-scheme: dark; }
  }
`;

const overrides = {
  'BlogListPage': ['BlogListPage', './src/blog'],
  'CodeBlock': ['DocumentationCodeBlock', './src/code-block'],
  'CodeInline': ['DocsInlineCode', '@codegena/ui-unified/docs'],
  'DocBreadcrumbs/Items/Home': ['HomeBreadcrumb', './src/navigation'],
  'DocItem/Paginator': ['DocItemPaginator', './src/navigation/pagination'],
  'DocSidebarItem': ['DocSidebarItem', './src/navigation/sidebar'],
  'Footer': ['DocumentationFooter', './src/navigation'],
  'Layout/Provider': ['DocumentationLayoutProvider', './src/appearance'],
  'Navbar/ColorModeToggle': ['NavbarActions', './src/navigation/navbar'],
  'Navbar/Logo': ['NavbarLogo', './src/navigation/navbar'],
  'NavbarItem/ComponentTypes': ['navbarItemTypes', './src/navigation/navbar'],
  'PaginatorNavLink': ['PaginatorNavLink', './src/navigation/pagination'],
  'Root': ['default', './src/dev-mode'],
} as const;

function renderThemeEntry(
  [binding, source]: readonly [string, string],
  directory: string,
  siteDir: string,
): string {
  const importPath = source.startsWith('./')
    ? relative(directory, resolve(siteDir, source)).replaceAll(sep, '/')
    : source;

  const exportedBinding = binding === 'default' ? binding : `${binding} as default`;

  return `export { ${exportedBinding} } from ${JSON.stringify(importPath)};\n`;
}

export function documentationThemePlugin({
  baseUrl,
  generatedFilesDir,
  siteDir,
}: LoadContext): Plugin {
  // createData writes to the generated directory for the plugin's default instance.
  const themePath = join(generatedFilesDir, pluginName, 'default', 'theme');

  return {
    name: pluginName,
    getThemePath: () => themePath,
    injectHtmlTags: () => ({
      headTags: [
        { tagName: 'style', innerHTML: startupBackgroundCss },
        ...documentationFonts.flatMap(({ asset, stylesheet }) => [
          {
            tagName: 'link',
            attributes: {
              rel: 'preload',
              href: `${baseUrl}assets/ui-theme/${asset}`,
              as: 'font',
              type: 'font/woff2',
              crossorigin: 'anonymous',
            },
          },
          {
            tagName: 'link',
            attributes: {
              rel: 'stylesheet',
              href: `${baseUrl}assets/ui-theme/${stylesheet}`,
            },
          },
        ]),
      ],
    }),
    async contentLoaded({ actions: { createData } }) {
      await Promise.all(Object.entries(overrides).map(([name, entry]) => {
        const directory = dirname(join(themePath, name));
        const content = renderThemeEntry(entry, directory, siteDir);

        return createData(`theme/${name}.ts`, content);
      }));
    },
  };
}
