import defaultTemplate from '@docusaurus/core/lib/ssg/ssgTemplate.html';
import type { Options, ThemeConfig } from '@docusaurus/preset-classic';
import type { Config } from '@docusaurus/types';
import { GlobExcludeDefault, normalizeUrl } from '@docusaurus/utils';

import { documentationThemePlugin } from './documentation-theme-plugin';
import { legacyArticlePaths } from './legacy-article-paths';
import { configureDocumentationRspack } from './rspack.config.mjs';
import { scopeDocumentationCss } from './scope-documentation-css.mjs';

const isHosted = process.env['CODEGENA_HOSTED_DOCS'] === 'true';
const baseUrl = isHosted ? '/docs/' : '/';

const config: Config = {
  title: 'Codegena',
  tagline: 'OpenAPI and JSON Schema code generation',
  url: isHosted
    ? 'https://codegena.dev'
    : 'https://codegena.org',
  baseUrl,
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
        Object.entries(legacyArticlePaths).forEach(([path, destination]) => addRoute({
          path: normalizeUrl([baseUrl, path]),
          // Docusaurus imports this from its generated route registry.
          component: '../src/navigation/legacy-article-redirect',
          exact: true,
          props: { destination: normalizeUrl([baseUrl, destination]) },
        }));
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
