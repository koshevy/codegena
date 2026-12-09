import type { Meta, StoryObj } from '@storybook/react';

import { EditorSkeleton } from './editor-skeleton';

const meta: Meta<typeof EditorSkeleton> = {
  args: { label: 'Code editor is loading' },
  component: EditorSkeleton,
  title: 'Codegena/Unified UI/Code Editor/Editor Skeleton',
};

export default meta;

export const Light: StoryObj<typeof EditorSkeleton> = {};

export const Dark: StoryObj<typeof EditorSkeleton> = {
  parameters: { codegenaTheme: 'dark' },
};
