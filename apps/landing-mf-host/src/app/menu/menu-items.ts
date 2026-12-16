import { GitHubInvertocatIcon } from '@codegena/ui-unified/github-invertocat-icon';
import {
  BookOpen,
  GitCompareArrows,
  HockeyStick,
  Info,
  Mail,
  Map,
  Newspaper,
} from 'lucide-react';

export const repositoryHref = 'https://github.com/koshevy/codegena';
export const privacyPolicyHref = '/docs/quality/personal-data-privacy';

export const menuItems = [
  { href: '/docs', icon: BookOpen, label: 'Docs' },
  { href: '/docs/roadmap-and-status', icon: Map, label: 'Roadmap and status' },
  {
    href: '/docs/overview/comparisons',
    icon: GitCompareArrows,
    label: 'Comparisons',
  },
  { href: '/docs/blog', icon: Newspaper, label: 'Blog' },
  { href: '/docs/about', icon: Info, label: 'About' },
  { href: '/docs/contacts', icon: Mail, label: 'Contacts' },
  {
    href: repositoryHref,
    icon: GitHubInvertocatIcon,
    label: 'GitHub',
  },
  { href: '/playground', icon: HockeyStick, label: 'Playground' },
] as const;

export const menuAction = {
  href: '/docs/guide/get-started',
  label: 'Get started',
} as const;

export const policyItems = [
  { href: '/docs/quality/security', label: 'Security' },
  { href: privacyPolicyHref, label: 'Personal data privacy' },
] as const;
