import type { GraphPayloadGroupNode } from '@codegena/graph-core';
import { convertFixtureToGraph } from '@codegena/graph-core/testing-utils';
import { TypescriptParserVisitor } from '@codegena/oas3-visitor-typescript';
import type { Meta, StoryObj } from '@storybook/react';

import { createFlowNodes } from './flow-elements/create-flow-nodes';
import { GraphNodeStory } from './story-utils';

const geometryLoaders = [async () => {
  const { graph } = await convertFixtureToGraph(
    'json-schema-from-internet-geometry.jsonc',
    [new TypescriptParserVisitor()],
  );
  const node = graph.nodes.find((candidate): candidate is GraphPayloadGroupNode => (
    candidate.data.kind === 'group'
    && candidate.data.fileName === 'geometry.ts'
  ));

  if (!node) {
    throw new Error('The geometry story needs its generated file node.');
  }

  return { data: node.data };
}];

const meta: Meta<typeof GraphNodeStory> = {
  component: GraphNodeStory,
  render: (args, { loaded }) => (
    <GraphNodeStory
      {...args}
      data={loaded['data']}
    />
  ),
  title: 'Codegena/Nodes/File',
};

export default meta;

export const Default: StoryObj<typeof GraphNodeStory> = {
  loaders: geometryLoaders,
};

export const LongFileName: StoryObj<typeof GraphNodeStory> = {
  loaders: geometryLoaders,
  render: (args, { loaded }) => (
    <GraphNodeStory
      {...args}
      data={{
        ...loaded['data'],
        fileName: 'json-schema-from-internet-geometry.generated.ts',
        label: 'json-schema-from-internet-geometry.generated.ts',
      }}
    />
  ),
};

export const Dark: StoryObj<typeof GraphNodeStory> = {
  loaders: geometryLoaders,
  parameters: { codegenaTheme: 'dark' },
};

export const HideUnconnectedHandles: StoryObj<typeof GraphNodeStory> = {
  loaders: geometryLoaders,
  render: (args, { loaded }) => (
    <GraphNodeStory
      {...args}
      data={{ ...loaded['data'], hideUnconnectedHandles: true }}
    />
  ),
};

export const BarrelFile: StoryObj<typeof GraphNodeStory> = {
  loaders: async () => {
    const { graph } = await convertFixtureToGraph(
      'oas3-onepassword-connect.json',
      [new TypescriptParserVisitor()],
    );

    const nodes = await createFlowNodes(graph, new Set(['.', '_common']));
    const barrel = nodes.find(({ id }) => id === '_common/index.ts');

    if (barrel?.data['isBarrel'] !== true) {
      throw new Error('The 1Password story needs its generated barrel file.');
    }

    return { barrel };
  },
  parameters: { codegenaTheme: 'dark' },
  render: (args, { loaded }) => (
    <GraphNodeStory
      {...args}
      data={loaded['barrel'].data}
      fileHeight={loaded['barrel'].initialHeight}
    />
  ),
};
