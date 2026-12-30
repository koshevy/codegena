import canvasColors from '@codegena/ui-theme/assets/canvas-colors.json';
import type { LoadContext, Plugin } from '@docusaurus/types';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { parse } from 'postcss';

import {
  blockingDocumentationFontCss,
  documentationFonts,
} from './documentation-font.mjs';
import { documentationRootClassName } from './documentation-root-class.mjs';
import { documentationStartupAsset } from './rspack.config.mjs';

const pluginName = 'codegena-documentation-theme';

function sharedPreloaderCss(siteDir: string): string {
  const resetPath = createRequire(join(siteDir, 'package.json'))
    .resolve('@codegena/ui-theme/assets/reset.css');
  const reset = parse(readFileSync(resetPath, 'utf8'), { from: resetPath });

  return reset.nodes.filter((rule) => (
    rule.toString().includes('.GlobalCSS__preloader')
    || (rule.type === 'atrule'
      && rule.name === 'keyframes'
      && rule.params === 'preloading-line')
  )).join('\n');
}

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

// The first paint follows the site palette until Docusaurus hydrates the page.
// language=postcss
const builtStartupCss = `
  html {
    --preloading-accent: 23 102 97;

    color-scheme: light dark;
  }

  html[data-theme='light'] { color-scheme: light; }

  html[data-theme='dark'] {
    --preloading-accent: 130 201 201;

    color-scheme: dark;
  }

  #__docusaurus {
    opacity: 1;
    transition: opacity 180ms ease-out;
  }

  body.GlobalCSS__preloading > #__docusaurus {
    opacity: 0;
    visibility: hidden;
  }

  @media (prefers-reduced-motion: reduce) {
    #__docusaurus {
      transition: none;
    }
  }

  html:not([data-has-hydrated='true']) {
    --docs-startup-canvas: light-dark(${canvasColors.light}, ${canvasColors.dark});
    --docs-startup-ink: light-dark(#0d0e10, #eef1f4);
    --docs-startup-muted: light-dark(#434c53, #b6c1cd);
    --docs-startup-link: light-dark(#176661, #82c9c9);

    background-color: var(--docs-startup-canvas);
    box-sizing: border-box;
    color: var(--docs-startup-ink);
    font-family: 'Golos Text', Roboto, Helvetica, Arial, sans-serif;
    font-size: 100%;

    *,
    *::before,
    *::after {
      box-sizing: inherit;
    }

    body {
      margin: 0;
      padding: 0;
    }

    .${documentationRootClassName} {
      --ifm-font-color-base: var(--docs-startup-ink);
      --ifm-font-color-secondary: var(--docs-startup-muted);
      --ifm-font-family-base: 'Golos Text', Roboto, Helvetica, Arial, sans-serif;
      --ifm-link-color: var(--docs-startup-link);
      --ifm-menu-color: var(--docs-startup-ink);
      --ifm-menu-color-active: var(--docs-startup-link);

      background:
        radial-gradient(
          ellipse 64% clamp(16rem, 36vw, 34rem) at center top,
          light-dark(rgb(119 78 145 / 11%), rgb(155 123 181 / 11%)) 22%,
          light-dark(rgb(49 163 161 / 8%), rgb(69 181 179 / 8%)) 48%,
          light-dark(rgb(88 138 213 / 5%), rgb(106 158 224 / 5%)) 74%,
          transparent
        ),
        var(--docs-startup-canvas);
      color: var(--docs-startup-ink);
      font-family: inherit;
      min-height: 100vh;
    }

    .theme-doc-markdown > p,
    .theme-doc-markdown .MuiAlert-root {
      font-family: Roboto, Helvetica, Arial, sans-serif;
      font-size: 1rem;
    }

    .${documentationRootClassName} a:any-link {
      color: var(--docs-startup-link);
    }

    .${documentationRootClassName}
      :is(.menu__link, .navbar__link):not(.menu__link--active, .navbar__link--active) {
      color: var(--docs-startup-ink);
    }
  }
`;

const overrides = {
  'Blog/Components/Author/Socials': [
    'BlogAuthorSocials',
    './src/blog',
  ],
  'BlogListPage': ['BlogListPage', './src/blog'],
  'CodeBlock': ['DocumentationCodeBlock', './src/code-block'],
  'CodeInline': ['DocsInlineCode', '@codegena/ui-unified/docs'],
  'DocBreadcrumbs/Items/Home': ['HomeBreadcrumb', './src/navigation'],
  'DocBreadcrumbs/StructuredData': ['DocsBreadcrumbsStructuredData', './src/navigation'],
  'DocItem/Footer': ['DocumentationArticleFooter', './src/navigation'],
  'DocItem/Paginator': ['DocItemPaginator', './src/navigation/pagination'],
  'DocSidebarItem': ['DocSidebarItem', './src/navigation/sidebar'],
  'Footer': ['DocumentationFooter', './src/navigation'],
  'Layout/Provider': ['DocumentationLayoutProvider', './src/appearance'],
  'Navbar/ColorModeToggle': ['NavbarActions', './src/navigation/navbar'],
  'Navbar/Logo': ['NavbarLogo', './src/navigation/navbar'],
  'NavbarItem/ComponentTypes': ['navbarItemTypes', './src/navigation/navbar'],
  'NotFound/Content': ['NotFoundPage', './src/home'],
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
  const isBuild = process.env['NODE_ENV'] === 'production';

  const startupCss = isBuild
    ? blockingDocumentationFontCss(baseUrl)
    + sharedPreloaderCss(siteDir)
    + builtStartupCss
    : startupBackgroundCss;

  return {
    name: pluginName,
    getThemePath: () => themePath,
    injectHtmlTags: () => ({
      preBodyTags: [
        {
          tagName: 'script',
          attributes: {
            src: baseUrl + documentationStartupAsset,
            ...(isBuild && { 'data-preload': true }),
          },
        },
        ...(isBuild
          ? [{
              tagName: 'div',
              attributes: {
                'class': 'GlobalCSS__preloader',
                'role': 'status',
                'aria-label': 'Loading documentation',
              },
            }]
          : []),
      ],
      headTags: [
        { tagName: 'style', innerHTML: startupCss },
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
          ...(isBuild
            ? []
            : [{
                tagName: 'link',
                attributes: {
                  rel: 'stylesheet',
                  href: `${baseUrl}assets/ui-theme/${stylesheet}`,
                },
              }]),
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
