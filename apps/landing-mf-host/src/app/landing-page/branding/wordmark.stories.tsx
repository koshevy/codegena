import { CodegenaWordmark as Wordmark } from '@codegena/ui-unified/branding';
import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof Wordmark> = {
  args: { isAnimated: true },
  component: Wordmark,
  parameters: { codegenaTheme: 'dark' },
  title: 'Codegena/Landing/Branding/Wordmark',
};

export default meta;

export const Default: StoryObj<typeof Wordmark> = {};

export const Still: StoryObj<typeof Wordmark> = {
  args: { isAnimated: false },
};
