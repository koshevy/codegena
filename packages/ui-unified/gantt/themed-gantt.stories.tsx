import type { Meta, StoryObj } from '@storybook/react-vite';
import { parseISO } from 'date-fns';

import { ThemedGantt } from './index';

const meta = {
  title: 'Gantt/Themed Gantt',
  component: ThemedGantt,
  args: {
    ariaLabel: 'Release plan',
    plannedFrom: parseISO('2026-12-16'),
    today: parseISO('2026-12-17'),
    items: [
      {
        id: 'kickoff',
        name: 'Kickoff',
        start: parseISO('2026-10-01'),
        end: parseISO('2026-12-15'),
        delayedTo: parseISO('2026-12-20'),
      },
      {
        id: 'generator',
        name: 'Generator',
        children: [
          {
            id: 'yaml',
            name: 'YAML input',
            start: parseISO('2026-12-20'),
            end: parseISO('2027-02-01'),
            dependsOn: ['kickoff'],
          },
          { id: 'speed', name: 'Faster generation', end: parseISO('2027-02-01') },
        ],
      },
      {
        id: 'plugins',
        name: 'Plugins',
        children: [
          { id: 'ky', name: 'Ky', href: '#ky', end: parseISO('2027-01-15') },
          { id: 'zod', name: 'Zod', note: 'Never' },
          { id: 'more', name: 'Additional plugins', start: parseISO('2027-02-01') },
        ],
      },
    ],
  },
} satisfies Meta<typeof ThemedGantt>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Roadmap: Story = {};
