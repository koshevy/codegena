import Link from '@mui/material/Link';
import type { Meta, StoryObj } from '@storybook/react';

import { SiteFooter } from './site-footer';
import { CodegenaWordmark } from '../wordmark';

const meta: Meta<typeof SiteFooter> = {
  component: SiteFooter,
  title: 'Codegena/Unified UI/Branding/Site Footer',
};

export default meta;

export const Light: StoryObj<typeof SiteFooter> = {};

export const Dark: StoryObj<typeof SiteFooter> = {
  parameters: { codegenaTheme: 'dark' },
};

export const LinkedBrand: StoryObj<typeof SiteFooter> = {
  args: {
    brand: (
      <Link
        aria-label="Codegena home"
        href="/"
      >
        <CodegenaWordmark />
      </Link>
    ),
    navigation: [
      { href: '/docs', label: 'Docs' },
      { href: '', label: 'Current page' },
    ],
    policies: [{ href: '/privacy', label: 'Privacy' }],
  },
};
