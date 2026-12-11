import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';
import {
  BookOpen,
  Bot,
  BrainCircuit,
  CircleHelp,
  CodeXml,
  FlaskConical,
  GitCompareArrows,
  Hammer,
  House,
  Info,
  Layers,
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
  Wrench,
  Zap,
} from 'lucide-static';
import { readFileSync } from 'node:fs';

type SidebarItem = Extract<SidebarsConfig[string], unknown[]>[number];

interface SidebarIcon {
  icon: string;
  brand?: true;
}

function loadBrandAsset(fileName: string): string {
  return readFileSync(new URL(`./sidebar-icons/${fileName}`, import.meta.url), 'utf8');
}

function brandIcon(fileName: string): SidebarIcon {
  return { ...sidebarIcon(loadBrandAsset(fileName)), brand: true };
}

function sidebarIcon(icon: string): { icon: string } {
  return { icon: `url("data:image/svg+xml,${encodeURIComponent(icon)}")` };
}

function article(
  id: string,
  icon: string | SidebarIcon,
): Extract<SidebarItem, { type: 'doc' | 'ref' }> {
  const customProps = typeof icon === 'string' ? sidebarIcon(icon) : { ...icon };

  return { type: 'doc', id, customProps };
}

function articleWithStatus(
  id: string,
  status: string,
  icon: SidebarIcon,
): Extract<SidebarItem, { type: 'doc' | 'ref' }> {
  return {
    type: 'doc',
    id,
    className: 'documentation-sidebar-planned',
    customProps: { ...icon, status },
  };
}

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
        article('overview/roadmap-and-status', Map),
        article('overview/core-features', Layers),
        article('overview/comparisons', GitCompareArrows),
        article('overview/promising-areas', Zap),
        article('overview/faq', BookOpen),
        {
          type: 'link',
          label: 'llms.txt',
          href: 'pathname:///llms.txt',
          autoAddBaseUrl: false,
          className: 'documentation-sidebar-llms',
          customProps: sidebarIcon(BrainCircuit),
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
        article('guide/ui-playground', Monitor),
        article('guide/typescript-library', Package),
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
    {
      type: 'category',
      label: 'Quality',
      collapsible: false,
      items: [
        article('quality/security', ShieldCheck),
        article('quality/personal-data-privacy', LockKeyhole),
        article('quality/testing-and-quality-assurance', FlaskConical),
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
          customProps: sidebarIcon(Newspaper),
        },
      ],
    },
  ],
};

export default sidebars;
