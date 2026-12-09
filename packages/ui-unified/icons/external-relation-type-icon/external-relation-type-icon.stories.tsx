import type { Meta, StoryObj } from '@storybook/react';

import { ExternalRelationTypeIcon } from './external-relation-type-icon';

const meta: Meta<typeof ExternalRelationTypeIcon> = {
  args: { relationType: 'import' },
  component: ExternalRelationTypeIcon,
  title: 'Codegena/Unified UI/Icons/External Relation Type',
};

export default meta;

export const Import: StoryObj<typeof ExternalRelationTypeIcon> = {};

export const Export: StoryObj<typeof ExternalRelationTypeIcon> = {
  args: { relationType: 'export' },
};

export const Package: StoryObj<typeof ExternalRelationTypeIcon> = {
  args: { relationType: 'package' },
};
