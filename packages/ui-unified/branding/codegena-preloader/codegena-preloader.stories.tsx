import type { Meta, StoryObj } from '@storybook/react';

import { CodegenaPreloader } from './codegena-preloader';

const meta: Meta<typeof CodegenaPreloader> = {
  args: {
    intervalMs: 400,
    size: 'md',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    fillColor: { control: 'color' },
    intervalMs: {
      control: { type: 'number', min: 1, step: 50 },
    },
    outlineColor: { control: 'color' },
  },
  component: CodegenaPreloader,
  parameters: { layout: 'centered' },
  title: 'Codegena/Unified UI/Branding/Codegena Preloader',
};

export default meta;

export const Light: StoryObj<typeof CodegenaPreloader> = {};

export const Dark: StoryObj<typeof CodegenaPreloader> = {
  parameters: { codegenaTheme: 'dark' },
};
