import type { Meta, StoryObj } from '@storybook/react';
import { Copy } from 'lucide-react';
import { fn } from 'storybook/test';

import { PanelIconAction } from './panel-icon-action';

const meta: Meta<typeof PanelIconAction> = {
  args: { icon: Copy, label: 'Copy schema', onClick: fn() },
  component: PanelIconAction,
  title: 'Codegena/Unified UI/Panels/Panel Icon Action',
};

export default meta;

export const CopySchema: StoryObj<typeof PanelIconAction> = {};
