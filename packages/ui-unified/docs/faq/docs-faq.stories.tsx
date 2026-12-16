import type { Meta, StoryObj } from '@storybook/react-vite';

import { DocsFaq } from './docs-faq';

const meta = {
  args: {
    items: [
      {
        answer: 'No. Schema conversion is deterministic.',
        question: 'Does generation need an AI model?',
      },
      {
        answer: (
          <>
            <p>Yes. The Playground converts schemas in the browser.</p>
            <p>Use the CLI for local development and automation.</p>
          </>
        ),
        question: 'Can Codegena run in a browser?',
      },
    ],
  },
  component: DocsFaq,
  title: 'Codegena/Unified UI/Docs/FAQ',
} satisfies Meta<typeof DocsFaq>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Questions: Story = {};
