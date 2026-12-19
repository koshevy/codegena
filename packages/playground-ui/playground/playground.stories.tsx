import { convertFixtureToGraph } from '@codegena/graph-core/testing-utils';
import { NotistackNotificationProvider } from '@codegena/notification-ui-notistack';
import { TypescriptParserVisitor } from '@codegena/oas3-typescript';
import {
  defaultFileReferenceResolution,
  FileReferenceResolutionContext,
} from '@codegena/playground-ui/navigation';
import type { Meta, StoryObj } from '@storybook/react';
import type { ReactElement, ReactNode } from 'react';
import { fn } from 'storybook/test';

import { Playground } from './playground';
import {
  loadModuleReferenceStory,
  WorkerConvertedFixtureStory,
} from '../.storybook/story-utils';

function LimitedNotificationProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  return (
    <NotistackNotificationProvider maxVisible={2}>
      {children}
    </NotistackNotificationProvider>
  );
}

const meta: Meta<typeof Playground> = {
  args: { persistenceKey: null },
  component: Playground,
  render: (args, { loaded }) => (
    <Playground
      {...args}
      graph={loaded['graph']}
      notificationProvider={NotistackNotificationProvider}
      sourceSchemaText={loaded['sourceSchemaText']}
    />
  ),
  title: 'Codegena/Playground',
};

export default meta;

export const Light: StoryObj<typeof Playground> = {
  args: { defaultThemeMode: 'light' },
  loaders: () => convertFixtureToGraph(
    'account.schema.jsonc', [new TypescriptParserVisitor()],
  ),
};

export const Dark: StoryObj<typeof Playground> = {
  args: { defaultThemeMode: 'dark' },
  parameters: { codegenaTheme: 'dark' },
  loaders: () => convertFixtureToGraph(
    'account.schema.jsonc', [new TypescriptParserVisitor()],
  ),
};

export const Yaml: StoryObj<typeof Playground> = {
  args: { sourceFileId: 'account.schema.yaml' },
  loaders: () => convertFixtureToGraph(
    'account.schema.yaml', [new TypescriptParserVisitor()],
  ),
};

export const Graph: StoryObj<typeof Playground> = {
  args: { defaultGeneratedView: 'graph' },
  loaders: () => convertFixtureToGraph(
    'account.schema.jsonc', [new TypescriptParserVisitor()],
  ),
};

export const SourceHidden: StoryObj<typeof Playground> = {
  args: { defaultSourceOpen: false },
  loaders: () => convertFixtureToGraph(
    'account.schema.jsonc', [new TypescriptParserVisitor()],
  ),
};

export const Comprehensive: StoryObj<typeof Playground> = {
  loaders: () => convertFixtureToGraph(
    'comprehensive.jsonc', [new TypescriptParserVisitor()],
  ),
};

export const DirectoryHierarchy: StoryObj<typeof Playground> = {
  loaders: () => convertFixtureToGraph(
    'oas3-onepassword-connect.json', [new TypescriptParserVisitor()],
  ),
};

export const Oas3PropertyAccess: StoryObj<typeof Playground> = {
  args: { sourceFileId: 'oas3-property-access.json' },
  loaders: () => convertFixtureToGraph(
    'oas3-property-access.json', [new TypescriptParserVisitor()],
  ),
};

export const OnePasswordPropertyAccess: StoryObj<typeof Playground> = {
  args: { sourceFileId: 'oas3-onepassword-connect-property-access.json' },
  loaders: () => convertFixtureToGraph(
    'oas3-onepassword-connect-property-access.json',
    [new TypescriptParserVisitor()],
  ),
};

const customDirectoryReferenceResolution = {
  ...defaultFileReferenceResolution,
  directoryEntryName: 'health-check-liveness-response',
};

export const CustomDirectoryReferences: StoryObj<typeof Playground> = {
  args: { defaultGeneratedView: 'list' },
  decorators: [(Story) => (
    <FileReferenceResolutionContext.Provider
      value={customDirectoryReferenceResolution}
    >
      <Story />
    </FileReferenceResolutionContext.Provider>
  )],
  loaders: DirectoryHierarchy.loaders,
};

export const ModuleReferences: StoryObj<typeof Playground> = {
  args: { defaultGeneratedView: 'list' },
  loaders: loadModuleReferenceStory,
};

export const ComprehensiveWithNotificationOverflow: StoryObj<typeof Playground> = {
  loaders: () => convertFixtureToGraph(
    'comprehensive.jsonc', [new TypescriptParserVisitor()],
  ),
  render: (args, { loaded }) => (
    <Playground
      {...args}
      graph={loaded['graph']}
      notificationProvider={LimitedNotificationProvider}
      sourceSchemaText={loaded['sourceSchemaText']}
    />
  ),
};

export const WarningWithoutDeclaration: StoryObj<typeof Playground> = {
  loaders: () => convertFixtureToGraph(
    'account-with-warning.schema.jsonc',
    [new TypescriptParserVisitor()],
  ),
};

export const ComprehensiveWithPersistence: StoryObj<typeof Playground> = {
  args: {
    persistenceKey: 'codegena.playground.story.comprehensive.v1',
  },
  loaders: () => convertFixtureToGraph(
    'comprehensive.jsonc', [new TypescriptParserVisitor()],
  ),
};

export const OnePasswordConnectWithPersistence: StoryObj<typeof Playground> = {
  args: {
    persistenceKey: 'codegena.playground.story.onepassword-connect.v1',
  },
  loaders: () => convertFixtureToGraph(
    'oas3-onepassword-connect.json', [new TypescriptParserVisitor()],
  ),
  name: '1Password Connect with Persistence',
};

export const GitHubRestApiWithPersistence: StoryObj<typeof Playground> = {
  args: {
    persistenceKey: 'codegena.playground.story.github-rest-api.v1',
  },
  name: 'GitHub REST API with Persistence',
  render: (args) => (
    <WorkerConvertedFixtureStory
      {...args}
      fixtureBaseUrl="/visitor-fixtures"
      fixtureName="oas3-api-github-com.json"
    />
  ),
};

export const AccountConvertedInWorker: StoryObj<typeof Playground> = {
  name: 'Account converted in worker',
  render: (args) => (
    <WorkerConvertedFixtureStory
      {...args}
      fixtureBaseUrl="/fixtures"
      fixtureName="account.schema.jsonc"
    />
  ),
};

export const PersistentLayout: StoryObj<typeof Playground> = {
  args: { persistenceKey: 'codegena.playground.story.persistence.v1' },
  loaders: () => convertFixtureToGraph(
    'account.schema.jsonc', [new TypescriptParserVisitor()],
  ),
};

export const HostNavigation: StoryObj<typeof Playground> = {
  args: { onSandwichButtonClick: fn() },
  loaders: () => convertFixtureToGraph(
    'account.schema.jsonc', [new TypescriptParserVisitor()],
  ),
};
