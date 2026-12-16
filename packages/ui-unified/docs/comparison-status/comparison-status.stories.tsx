import type { Meta, StoryObj } from '@storybook/react-vite';

import { ComparisonStatus } from './index';

const meta = {
  title: 'Codegena/Unified UI/Docs/Comparison status',
  component: ComparisonStatus,
  args: { status: 'supported' },
} satisfies Meta<typeof ComparisonStatus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Statuses: Story = {
  render: () => (
    <>
      <ComparisonStatus status="supported" />
      <ComparisonStatus status="incompletely" />
      <ComparisonStatus status="notSupported" />
      <ComparisonStatus status="error" />
    </>
  ),
};
