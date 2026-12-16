import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';
import {
  AppWindow,
  BookOpen,
  Bot,
  BrainCircuit,
  CircleHelp,
  CodeXml,
  FileText,
  FlaskConical,
  GitCompareArrows,
  GraduationCap,
  Hammer,
  HandCoins,
  House,
  Info,
  Laptop,
  LockKeyhole,
  Mail,
  Map,
  Monitor,
  Newspaper,
  Package,
  Plug,
  Rocket,
  ShieldCheck,
  Terminal,
  Users,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-static';

import { coreFeaturesCategory } from './core-features-sidebar';
import {
  article,
  articleWithStatus,
  brandIcon,
  highlightedArticle,
  loadBrandAsset,
  sidebarIcon,
} from './sidebar-items';

const sidebars: SidebarsConfig = {
  documentation: [
    {
      type: 'link',
      label: 'Home',
      href: '/',
      customProps: sidebarIcon(House),
    },
    {
      type: 'category',
      label: 'Overview',
      collapsible: false,
      items: [
        article('overview/why', CircleHelp),
        highlightedArticle('overview/comparisons', GitCompareArrows),
        article('overview/roadmap-and-status', Map),
        article('overview/promising-areas', Zap),
        article('overview/faq', BookOpen),
        {
          type: 'link',
          label: 'llms.txt',
          href: 'pathname:///llms.txt',
          autoAddBaseUrl: false,
          className: 'documentation-sidebar-llms',
          customProps: {
            ...sidebarIcon(BrainCircuit),
            description: 'A plain-text map of these docs for AI assistants',
          },
        },
      ],
    },
    {
      type: 'category',
      label: 'Guide',
      collapsible: false,
      items: [
        article('guide/get-started', Rocket),
        article('guide/cli', Terminal),
        {
          type: 'category',
          label: 'UI Playground',
          customProps: sidebarIcon(Monitor),
          items: [
            article('guide/ui-playground/work-locally', Laptop),
            article('guide/ui-playground/integrate-into-your-web-app', AppWindow),
          ],
        },
        {
          type: 'category',
          label: 'TypeScript library',
          customProps: sidebarIcon(Package),
          items: [
            article('guide/typescript-library/learn-the-api', GraduationCap),
            article('guide/typescript-library/practical-cases', Workflow),
          ],
        },
        {
          type: 'category',
          label: 'Extend and contribute',
          customProps: sidebarIcon(Hammer),
          items: [
            article('guide/extend-and-contributing/create-own-plugin', CodeXml),
            article('guide/extend-and-contributing/contribute', Users),
          ],
        },
        {
          type: 'category',
          label: 'Plugins',
          customProps: sidebarIcon(Plug),
          items: [
            article('guide/plugins/overview', BookOpen),
            article('guide/plugins/ajv-validators', brandIcon('ajv.svg')),
            articleWithStatus(
              'guide/plugins/mocks-extractor',
              'Soon',
              sidebarIcon(FlaskConical),
            ),
            articleWithStatus(
              'guide/plugins/tanstack-query',
              'Soon',
              brandIcon('tanstack.svg'),
            ),
            articleWithStatus('guide/plugins/alovajs', 'Soon', brandIcon('alova.svg')),
            articleWithStatus('guide/plugins/undici', 'Soon', brandIcon('nodejs.svg')),
            articleWithStatus(
              'guide/plugins/hono-proxy', 'Under consideration', brandIcon('hono.svg'),
            ),
            articleWithStatus(
              'guide/plugins/nx',
              'Soon',
              sidebarIcon(loadBrandAsset('nx.svg')),
            ),
            articleWithStatus(
              'guide/plugins/zod',
              'Probably never',
              brandIcon('zod.svg'),
            ),
            article('guide/plugins/create-your-own-plugins', CodeXml),
          ],
        },
        {
          type: 'category',
          label: 'Tools',
          customProps: sidebarIcon(Wrench),
          items: [
            article('guide/tools/playground-standalone', Monitor),
            articleWithStatus(
              'guide/tools/plugin-for-codex',
              'Soon',
              brandIcon('codex.svg'),
            ),
            articleWithStatus(
              'guide/tools/plugin-for-claude',
              'Soon',
              brandIcon('claude.svg'),
            ),
            articleWithStatus(
              'guide/tools/extension-for-vscode',
              'Soon',
              brandIcon('vscode.svg'),
            ),
            articleWithStatus(
              'guide/tools/spec-generation-ai-agent',
              'Under consideration',
              sidebarIcon(Bot),
            ),
            articleWithStatus(
              'guide/tools/collaboration-tools',
              'Under consideration',
              sidebarIcon(Users),
            ),
            articleWithStatus(
              'guide/tools/enricher-ai-agent', 'Under consideration', sidebarIcon(Bot),
            ),
          ],
        },
      ],
    },
    coreFeaturesCategory,
    {
      type: 'category',
      label: 'Quality',
      collapsible: false,
      items: [
        article('quality/security', ShieldCheck),
        article('quality/personal-data-privacy', LockKeyhole),
        article('quality/testing-and-quality-assurance', FlaskConical),
        article('quality/terms-of-use', FileText),
      ],
    },
    {
      type: 'category',
      label: 'Project info',
      collapsible: false,
      items: [
        article('project-info/about', Info),
        article('project-info/contacts', Mail),
        {
          type: 'link',
          label: 'Blog',
          href: '/blog',
          customProps: {
            ...sidebarIcon(Newspaper),
            description: 'News, releases and notes on how Codegena is built',
          },
        },
        article('project-info/for-investors-and-sponsors', HandCoins),
      ],
    },
  ],
};

export default sidebars;
