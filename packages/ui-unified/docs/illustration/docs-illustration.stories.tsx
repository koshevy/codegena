import type { Meta, StoryObj } from '@storybook/react-vite';

import { DocsIllustration } from './docs-illustration';

const favicon = new URL('../../assets/codegena-favicon.svg', import.meta.url);
const fullMark = {
  alt: 'Codegena favicon',
  description: 'The full mark used in the browser tab.',
  src: favicon.href,
};
const detail = {
  alt: 'Codegena favicon detail',
  description: 'A closer look at the mark’s stepped edges.',
  src: favicon.href + '#svgView(viewBox(0,0,96,96))',
};

const meta = {
  args: {
    ariaLabel: 'Codegena branding',
    items: [fullMark],
  },
  component: DocsIllustration,
  parameters: { layout: 'centered' },
  title: 'Codegena/Unified UI/Docs/Illustration',
} satisfies Meta<typeof DocsIllustration>;

export default meta;

type Story = StoryObj<typeof meta>;

export const SingleImage: Story = {};

export const Gallery: Story = {
  args: {
    items: [fullMark, detail],
    overlayBorderRadius: 16,
  },
};
