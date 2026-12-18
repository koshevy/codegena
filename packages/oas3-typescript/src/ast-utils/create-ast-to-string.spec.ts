/* eslint-disable max-len -- Generated module declarations are asserted verbatim. */
import { createSourceFile, ScriptKind, ScriptTarget } from 'typescript';

import { createAstToString } from './create-ast-to-string';

describe('createAstToString', () => {
  it('should format a complete file and wrap long named imports', async () => {
    const sourceText = [
      `import type { PathParametersActionsAddCustomLabelsToSelfHostedRunnerForOrg } from './path-parameters-actions-add-custom-labels-to-self-hosted-runner-for-org';`,
      'export type Result = PathParametersActionsAddCustomLabelsToSelfHostedRunnerForOrg;',
    ].join('\n');

    const sourceFile = createSourceFile(
      'result.ts',
      sourceText,
      ScriptTarget.Latest,
      false,
      ScriptKind.TS,
    );

    expect(await createAstToString(sourceFile, 'result.ts')()).toBe(`import type {
  PathParametersActionsAddCustomLabelsToSelfHostedRunnerForOrg,
} from './path-parameters-actions-add-custom-labels-to-self-hosted-runner-for-org';

export type Result = PathParametersActionsAddCustomLabelsToSelfHostedRunnerForOrg;`);
  });

  it('should wrap the module path when it exceeds the configured width', async () => {
    const sourceText = [
      `import type { QueryParametersCodespacesListDevcontainersInRepositoryForAuthenticatedUser } from './query-parameters-codespaces-list-devcontainers-in-repository-for-authenticated-user';`,
      'export type Result = QueryParametersCodespacesListDevcontainersInRepositoryForAuthenticatedUser;',
    ].join('\n');

    const sourceFile = createSourceFile(
      'result.ts',
      sourceText,
      ScriptTarget.Latest,
      false,
      ScriptKind.TS,
    );

    expect(await createAstToString(sourceFile, 'result.ts')()).toBe(`import type {
  QueryParametersCodespacesListDevcontainersInRepositoryForAuthenticatedUser,
} from
  './query-parameters-codespaces-list-devcontainers-in-repository-for-authenticated-user';

export type Result =
  QueryParametersCodespacesListDevcontainersInRepositoryForAuthenticatedUser;`);
  });

  it('should wrap long named type re-exports in a barrel', async () => {
    const sourceText = [
      `export type { ResponsePostAppsAppIdUploadsUploadIdComplete } from './response-post-apps-app-id-uploads-upload-id-complete';`,
      `export type { PathParametersPostAppsAppIdUploadsUploadIdComplete } from './path-parameters-post-apps-app-id-uploads-upload-id-complete';`,
      `export type { QueryParametersPostAppsAppIdUploadsUploadIdComplete } from "./path-parameters-post-app's-app-id-uploads-upload-id-complete";`,
      'export type { Status } from \'./status\';',
    ].join('\n');

    const sourceFile = createSourceFile(
      'index.ts',
      sourceText,
      ScriptTarget.Latest,
      false,
      ScriptKind.TS,
    );

    expect(await createAstToString(sourceFile, 'index.ts')()).toBe(`export type {
  ResponsePostAppsAppIdUploadsUploadIdComplete,
} from './response-post-apps-app-id-uploads-upload-id-complete';
export type {
  PathParametersPostAppsAppIdUploadsUploadIdComplete,
} from './path-parameters-post-apps-app-id-uploads-upload-id-complete';
export type {
  QueryParametersPostAppsAppIdUploadsUploadIdComplete,
} from "./path-parameters-post-app's-app-id-uploads-upload-id-complete";
export type { Status } from './status';`);
  });

  it('should preserve re-export text inside a template literal', async () => {
    const sourceText = [
      'export type Wire = `',
      `export type { PathParametersPostAppsAppIdUploadsUploadIdComplete } from './path-parameters-post-apps-app-id-uploads-upload-id-complete';`,
      '`;',
    ].join('\n');

    const sourceFile = createSourceFile(
      'wire.ts',
      sourceText,
      ScriptTarget.Latest,
      false,
      ScriptKind.TS,
    );

    expect(await createAstToString(sourceFile, 'wire.ts')()).toBe(sourceText);
  });
});
