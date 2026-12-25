import Box from '@mui/material/Box';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { DocsAlert, DocsInlineCode, DocsTabs, DocsTerminal } from './index';

const meta = {
  title: 'Docs/Article components',
  component: DocsTabs,
  args: {
    ariaLabel: 'Installation method',
    items: [
      { label: 'npm', value: 'npm', content: <DocsInlineCode>npm ci</DocsInlineCode> },
      {
        label: 'Bun',
        value: 'bun',
        content: <DocsInlineCode>bun install</DocsInlineCode>,
      },
    ],
  },
} satisfies Meta<typeof DocsTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Installation: Story = {
  render: (args) => (
    <>
      <DocsAlert severity="info">
        Run these commands from the repository root.
      </DocsAlert>
      <DocsTabs {...args} />
    </>
  ),
};

export const OverflowingTabs: Story = {
  args: {
    ariaLabel: 'Generated result',
    items: [
      { label: 'Source schema', value: 'source', content: 'A JSON Schema' },
      { label: 'Codegena', value: 'codegena', content: 'A literal type' },
      { label: 'OpenAPI Generator', value: 'generator', content: 'A string' },
      { label: 'json-schema-to-typescript', value: 'json', content: 'A string' },
      { label: 'quicktype', value: 'quicktype', content: 'A string' },
    ],
  },
  render: (args) => (
    <Box width={480}>
      <DocsTabs {...args} />
    </Box>
  ),
};

const terminalOutput = [
  '\u{1B}[33mWARN\u{1B}[39m: Property "minLength" at',
  'components.schemas.Pet.properties.name was ignored.',
  'TypeScript cannot represent string length constraints.',
  'Encountered at:',
  '\u{1B}[34m/Users/me/my-app/pets.json:22:19\u{1B}[39m',
  'Generated 5 TypeScript file(s) in 0.05s.',
].join('\n');

export const Terminal: Story = {
  render: () => (
    <DocsTerminal
      caption="An illustration, not a live session."
      command="npx oas3ts convert pets.json"
      output={terminalOutput}
    />
  ),
};
