import type { Meta, StoryObj } from '@storybook/react';
import { Files, Folders } from 'lucide-react';

import { CountBadge } from './count-badge';

const meta: Meta<typeof CountBadge> = {
  args: { icon: Files, label: '12 files' },
  component: CountBadge,
  title: 'Codegena/Unified UI/Counts/Count Badge',
};

export default meta;

export const FileCount: StoryObj<typeof CountBadge> = {};

export const DirectoryStatus: StoryObj<typeof CountBadge> = {
  args: {
    icon: Folders,
    label: 3,
    statusLabel: '3 directories in the current selection',
  },
  parameters: { codegenaTheme: 'dark' },
};
