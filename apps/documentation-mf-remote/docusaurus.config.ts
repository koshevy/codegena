import defaultTemplate from '@docusaurus/core/lib/ssg/ssgTemplate.html';
import type { Options, ThemeConfig } from '@docusaurus/preset-classic';
import type { Config } from '@docusaurus/types';
import { GlobExcludeDefault, normalizeUrl } from '@docusaurus/utils';
import { writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

import { documentationThemePlugin } from './documentation-theme-plugin';
import { legacyArticlePaths } from './legacy-article-paths';
import {
  configureDocumentationRspack,
  documentationFaviconAsset,
} from './rspack.config.mjs';
import { scopeDocumentationCss } from './scope-documentation-css.mjs';

const isHosted = process.env['CODEGENA_HOSTED_DOCS'] === 'true';
const baseUrl = isHosted ? '/docs/' : '/';

function mapLegacyArticleToRedirects(
  [path, destination]: [string, string],
): [string, string][] {
  const source = normalizeUrl([baseUrl, path]);
  const target = normalizeUrl([baseUrl, destination]);

  return [[source, target], [`${source}/index.html`, target]];
}

const config: Config = {
  title: 'Codegena',
  tagline: 'OpenAPI and JSON Schema code generation',
  url: isHosted
    ? 'https://codegena.dev'
    : 'https://codegena.org',
  baseUrl,
  favicon: documentationFaviconAsset,
  // Only federation hosts need the container. Docusaurus includes all entrypoints
  // in the static template, independently of the dev server's excludeChunks.
  ssrTemplate: `<% it.scripts = it.scripts.filter(src => src !== 'remoteEntry.js') %>
    ${defaultTemplate}`,
  // The diagnostic banner injects an inline script on the Docs home page.
  baseUrlIssueBanner: false,
  staticDirectories: ['static', 'docs/assets'],
  organizationName: 'koshevy',
  projectName: 'codegena',
  onBrokenLinks: 'throw',
  future: {
    faster: true,
    v4: {
      fasterByDefault: true,
      mdx1CompatDisabledByDefault: true,
      removeLegacyPostBuildHeadAttribute: true,
      siteStorageNamespacing: true,
      // Flattened cascade layers add ID specificity that overrides runtime MUI styles.
      useCssCascadeLayers: false,
    },
  },
  storage: { type: 'localStorage', namespace: 'codegena-documentation' },
  presets: [
    ['classic', {
      docs: {
        routeBasePath: '/',
        sidebarPath: './sidebars.ts',
        exclude: [...GlobExcludeDefault, '**/code-examples/**'],
      },
      blog: {
        blogTitle: 'Blog',
        blogDescription: 'Codegena development notes',
        showReadingTime: true,
      },
      sitemap: {
        createSitemapItems: async ({ defaultCreateSitemapItems, ...params }) => {
          const items = await defaultCreateSitemapItems(params);

          if (isHosted) {
            items.unshift(
              { url: normalizeUrl([params.siteConfig.url, '/']) },
              { url: normalizeUrl([params.siteConfig.url, '/playground']) },
            );
          }

          return items;
        },
        ignorePatterns: Object.keys(legacyArticlePaths)
          .map((path) => normalizeUrl([baseUrl, path])),
      },
    } satisfies Options],
  ],
  themes: [documentationThemePlugin],
  plugins: [
    (context) => ({
      name: 'codegena-documentation-federation',
      contentLoaded: ({ actions: { addRoute } }) => {
        if (isHosted) {
          return;
        }

        // Standalone and federated Docs have no Hono server.
        const component = relative(
          context.generatedFilesDir,
          join(context.siteDir, 'src/navigation/legacy-article-redirect'),
        ).replaceAll(sep, '/');

        Object.entries(legacyArticlePaths).forEach(([path, destination]) => addRoute({
          path,
          component,
          exact: true,
          props: { destination },
        }));
      },
      postBuild: async ({ outDir, routesPaths }) => {
        if (!isHosted) {
          return;
        }

        // Only published pages have an index alias. Unknown paths must stay 404s.
        const indexFiles = routesPaths
          .filter((route) => !route.endsWith('.html'))
          .map((route) => [normalizeUrl([route, 'index.html']), route]);

        const movedArticles = Object.entries(legacyArticlePaths)
          .flatMap((article) => mapLegacyArticleToRedirects(article));

        const manifest = JSON.stringify([...indexFiles, ...movedArticles]);

        await writeFile(join(outDir, 'redirects.json'), manifest);
      },
      configurePostCss: (options) => {
        options.plugins.push(scopeDocumentationCss);

        return options;
      },
      configureWebpack: (_config, isServer, { currentBundler }) => (
        configureDocumentationRspack(
          _config, isServer, context.siteDir, currentBundler, isHosted,
        )
      ),
    }),
  ],
  themeConfig: {
    colorMode: { defaultMode: 'dark', respectPrefersColorScheme: true },
    navbar: {
      title: 'Codegena',
      items: [
        {
          to: '/',
          label: 'Docs',
          position: 'left',
          activeBaseRegex: `^${baseUrl}(?!(blog|roadmap-and-status|about|contacts)(/|$))`,
        },
        { to: '/roadmap-and-status', label: 'Roadmap and status', position: 'left' },
        { to: '/blog', label: 'Blog', position: 'left' },
        { to: '/about', label: 'About', position: 'left' },
        { to: '/contacts', label: 'Contacts', position: 'left' },
        { type: 'custom-playground', position: 'left' },
      ],
    },
    footer: {},
  } satisfies ThemeConfig,
};

export default config;
