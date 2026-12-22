import { createTestingLogger } from '@codegena/oas3-core/logger';
import { extractTransitiveNodesFromSchema } from '@codegena/oas3-core/transitive-parser';
import {
  UltimateParser,
  type UltimateParserVisitorResultGroup,
} from '@codegena/oas3-core/ultimate-parser';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, posix } from 'node:path';
import {
  createProgram,
  createSourceFile,
  flattenDiagnosticMessageText,
  getJSDocCommentsAndTags,
  getPreEmitDiagnostics,
  getTextOfJSDocComment,
  isInterfaceDeclaration,
  isJSDoc,
  isPropertySignature,
  type JSDoc,
  ModuleKind,
  ModuleResolutionKind,
  ScriptTarget,
} from 'typescript';

import { jsonSchemaToTypescript } from '../../json-schema-to-typescript';
import { TypescriptParserVisitor } from '../../typescript-parser-visitor';
import type {
  TypescriptParserVisitorResult,
} from '../../typescript-parser-visitor-result';

/* eslint-disable max-len -- Exact generated TypeScript output is compared verbatim. */

const fixturePath = join(
  __dirname,
  '../__fixtures__/oas3-inventory.json',
);

const fileLayoutFixturePath = join(
  __dirname,
  '../__fixtures__/oas3-file-layout.json',
);

const eventComponentsFixturePath = join(
  __dirname,
  '../__fixtures__/oas3-event-components.json',
);

const arrayResponseComponentsFixturePath = join(
  __dirname,
  '../__fixtures__/oas3-array-response-components.json',
);

const operationIdentitiesFixturePath = join(
  __dirname,
  '../__fixtures__/oas3-operation-identities.json',
);

const operationBreadcrumbsFixturePath = join(
  __dirname,
  '../__fixtures__/oas3-operation-breadcrumbs.json',
);

const discriminatorFixturePath = createRequire(__filename).resolve(
  '@codegena/oas3-example-specs/oas3-discriminator.json',
);

const accessFixturePath = join(
  __dirname,
  '../__fixtures__/oas3-access-declarations.json',
);

const accessMemberNames = [
  'PathParametersSaveItem',
  'QueryParametersSaveItem',
  'RequestSaveItem',
  'RequestHeadersSaveItem',
  'ResponseSaveItem',
  'ResponseHeadersSaveItem',
];

async function renderDeclaration(
  items: TypescriptParserVisitorResult[],
  name: string,
): Promise<string> {
  const item = items.find(({ identifierName }) => (
    identifierName === name
  ));

  if (!item) {
    throw new Error(`Missing generated declaration ${name}.`);
  }

  return item.toString();
}

async function expectCompiles(
  groups: UltimateParserVisitorResultGroup[],
  usageSource: string,
): Promise<void> {
  const outputDirectory = mkdtempSync(join(tmpdir(), 'codegena-oas3-'));

  try {
    const fileNames = await Promise.all(groups.map(async (group) => {
      const fileName = join(outputDirectory, group.fileName);

      mkdirSync(dirname(fileName), { recursive: true });
      writeFileSync(fileName, await group.toString());

      return fileName;
    }));

    const usageFileName = join(outputDirectory, 'usage.ts');

    writeFileSync(usageFileName, usageSource);

    const program = createProgram([...fileNames, usageFileName], {
      module: ModuleKind.ESNext,
      moduleResolution: ModuleResolutionKind.Bundler,
      noEmit: true,
      skipLibCheck: true,
      strict: true,
      target: ScriptTarget.ES2022,
      verbatimModuleSyntax: true,
    });

    const diagnostics = getPreEmitDiagnostics(program)
      .map(({ messageText }) => (
        flattenDiagnosticMessageText(messageText, '\n')
      ));

    expect(diagnostics).toEqual([]);
  }
  finally {
    rmSync(outputDirectory, { force: true, recursive: true });
  }
}

describe('OpenAPI visitors', () => {
  it.each(['singleFile', 'separateFiles'] as const)(
    'keeps HTTP type names and omits incompatible inline fields in %s mode',
    async (mode) => {
      const groups = await jsonSchemaToTypescript({
        mode,
        srcFilePath: accessFixturePath,
      });
      const items = groups.flatMap(({ groupedItems }) => groupedItems);

      const operationPrefix = /^(?:PathParameters|QueryParameters|Request|Response)/;
      const operationNames = items.flatMap(({ identifierName }) => (
        identifierName && operationPrefix.test(identifierName)
          ? [identifierName]
          : []
      ));

      expect(operationNames.toSorted()).toEqual(accessMemberNames.toSorted());

      const request = await renderDeclaration(items, 'RequestSaveItem');
      const response = await renderDeclaration(items, 'ResponseSaveItem');
      const query = await renderDeclaration(items, 'QueryParametersSaveItem');
      const requestHeaders = await renderDeclaration(items, 'RequestHeadersSaveItem');
      const responseHeaders = await renderDeclaration(items, 'ResponseHeadersSaveItem');

      expect(request).toContain('ItemRecordWritable');
      expect(request).toContain('token: string;');
      expect(request).not.toMatch(/\bserverId\??:/);
      expect(response).toContain('ItemRecordReadable');
      expect(response).toContain('serverId: string;');
      expect(response).not.toMatch(/\btoken\??:/);
      expect(query).toContain('cursor?: string;');
      expect(query).not.toContain('serverCursor');
      expect(requestHeaders).toContain('"X-Client"?: string;');
      expect(requestHeaders).not.toContain('X-Server');
      expect(responseHeaders).toContain('"X-Result"?: string;');
      expect(responseHeaders).toContain('"X-Trace"?: TraceId;');
      expect(responseHeaders).not.toContain('X-Internal');
      expect(responseHeaders).not.toContain('OpenAPI response variants omit it.');
    },
  );

  it('resolves each operation member once and tracks its dependencies in order', () => {
    const logger = createTestingLogger([]);

    const nodes = extractTransitiveNodesFromSchema({
      logger,
      srcFilePath: accessFixturePath,
    });
    const operation = nodes.find((node) => node.type === 'entrypointRecord');

    if (!operation) {
      throw new Error('Expected the saveItem operation.');
    }

    const visitor = new TypescriptParserVisitor();
    const parser = new UltimateParser([visitor], logger);
    const render = jest.spyOn(parser, 'renderTransitiveNodeWithoutImports');
    const group = parser.renderAllTransitiveNodesInSingleFile(visitor, [operation]);

    const resolved = render.mock.calls.flatMap(([, node]) => (
      node.suggestedName && accessMemberNames.includes(node.suggestedName)
        ? [node.suggestedName]
        : []
    ));

    const dependencies = group.groupedItems[0].dependencies?.map((dependency) => (
      typeof dependency === 'function' ? 'deferred' : dependency.identifierName
    ));

    expect(resolved).toEqual(accessMemberNames);
    expect(dependencies).toEqual([
      'ItemRecordWritable',
      'ItemRecord',
      'TraceId',
      'ItemRecordReadable',
      ...accessMemberNames,
    ]);
  });

  it('adds access notes to reusable fields with and without descriptions', async () => {
    const groups = await jsonSchemaToTypescript({
      mode: 'singleFile',
      srcFilePath: accessFixturePath,
    });

    const output = await groups[0].toString();
    const sourceFile = createSourceFile('output.ts', output, ScriptTarget.Latest, true);

    const model = sourceFile.statements.filter(isInterfaceDeclaration)
      .find(({ name }) => name.text === 'ItemRecord');

    const fields = model?.members.filter(isPropertySignature) ?? [];

    const fieldDoc = (name: string): JSDoc | undefined => {
      const field = fields.find((member) => member.name.getText(sourceFile) === name);

      return field ? getJSDocCommentsAndTags(field).find(isJSDoc) : undefined;
    };

    const fieldDescription = (name: string): string | undefined => (
      getTextOfJSDocComment(fieldDoc(name)?.comment)?.replaceAll(/\s+/g, ' ')
    );

    const readOnlyNote = [
      'The schema marks this field `readOnly`.',
      'OpenAPI request variants omit it.',
    ].join(' ');

    const writeOnlyNote = [
      'The schema marks this field `writeOnly`.',
      'OpenAPI response variants omit it.',
    ].join(' ');

    expect(fieldDescription('id')).toBe(`The stable item identifier. ${readOnlyNote}`);
    expect(fieldDescription('version')).toBe(readOnlyNote);
    expect(fieldDescription('token')).toBe(`A one-time token. ${writeOnlyNote}`);
    expect(fieldDescription('secret')).toBe(writeOnlyNote);
    expect(fieldDescription('trace')).toBe(readOnlyNote);

    const privateRemarks = fieldDoc('token')?.tags?.find(({ tagName }) => (
      tagName.text === 'privateRemarks'
    ));

    expect(getTextOfJSDocComment(privateRemarks?.comment))
      .toBe('Rotate this token after use.');
  });

  it.each([
    [true, false],
    [false, true],
    [true, true],
    [false, false],
  ])('projects a component with read-only %s and write-only %s marks', async (
    readOnly,
    writeOnly,
  ) => {
    const content = {
      'application/json': { schema: { $ref: '#/components/schemas/Pet' } },
    };

    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: '3.0.3',
        info: { title: 'Pets API', version: '1.0.0' },
        paths: {
          '/pets': {
            post: {
              operationId: 'savePet',
              requestBody: { content },
              responses: {
                '200': { description: 'Saved pet', content },
                '201': { description: 'Created pet', content },
              },
            },
          },
        },
        components: {
          schemas: {
            Pet: {
              type: 'object',
              properties: {
                id: { type: 'string', readOnly },
                tag: { type: 'string', readOnly },
                secret: { type: 'string', writeOnly },
                name: { type: 'string' },
              },
            },
          },
        },
      }),
      mode: 'separateFiles',
      srcFileId: 'pets.json',
    });

    const items = groups.flatMap(({ groupedItems }) => groupedItems);
    const aliasNames = items.map(({ identifierName }) => identifierName);

    expect(aliasNames.filter((name) => name === 'PetWritable'))
      .toHaveLength(Number(readOnly));
    expect(aliasNames.filter((name) => name === 'PetReadable'))
      .toHaveLength(Number(writeOnly));

    if (readOnly) {
      expect(await renderDeclaration(items, 'PetWritable'))
        .toBe('export type PetWritable = Omit<Pet, "id" | "tag">;');
    }

    if (writeOnly) {
      expect(await renderDeclaration(items, 'PetReadable'))
        .toBe('export type PetReadable = Omit<Pet, "secret">;');
    }

    expect(await renderDeclaration(items, 'RequestSavePet'))
      .toMatch(readOnly ? /\? PetWritable\b/ : /\? Pet\b/);
    expect(await renderDeclaration(items, 'ResponseSavePet'))
      .toMatch(writeOnly ? /\? PetReadable\b/ : /\? Pet\b/);

    const pet = groups.find(({ groupedItems }) => groupedItems.some(
      ({ identifierName }) => identifierName === 'Pet',
    ));

    expect(pet).toBeDefined();

    const projections = groups.filter(({ groupedItems }) => groupedItems.some(
      ({ identifierName }) => identifierName === 'PetWritable'
        || identifierName === 'PetReadable',
    ));

    projections.forEach((group) => {
      expect(group.relatedGroups).toContain(pet);
    });
  });

  it('generates required discriminator literals on inline and named branches', async () => {
    const groups = await jsonSchemaToTypescript({
      mode: 'singleFile',
      srcFilePath: discriminatorFixturePath,
    });

    const { groupedItems } = groups[0];

    expect(await renderDeclaration(groupedItems, 'Cat')).toBe([
      'export interface Cat {',
      '    name: string;',
      '}',
    ].join('\n'));
    expect(await renderDeclaration(groupedItems, 'Pet')).toBe([
      'export type Pet = (Cat & {',
      '    kind: "cat";',
      '}) | {',
      '    barks: boolean;',
      '    kind: "dog";',
      '};',
    ].join('\n'));
  });

  it.each([
    ['an explicit', { cat: '#/components/schemas/Cat', dog: '#/components/schemas/Dog' }, ['cat', 'dog']],
    ['an implicit', undefined, ['Cat', 'Dog']],
  ] as const)('tags every named branch with its own value from %s mapping', async (
    _kind,
    mapping,
    [catTag, dogTag],
  ) => {
    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: '3.1.0',
        info: { title: 'Pets API', version: '1.0.0' },
        paths: {
          '/pets': {
            get: {
              operationId: 'getPet',
              responses: {
                '200': {
                  description: 'Pet',
                  content: {
                    'application/json': { schema: { $ref: '#/components/schemas/Pet' } },
                  },
                },
              },
            },
          },
        },
        components: {
          schemas: {
            Pet: {
              oneOf: [
                { $ref: '#/components/schemas/Cat' },
                { $ref: '#/components/schemas/Dog' },
              ],
              discriminator: { propertyName: 'petType', ...(mapping && { mapping }) },
            },
            Cat: {
              type: 'object',
              required: ['petType', 'indoor'],
              properties: { petType: { type: 'string' }, indoor: { type: 'boolean' } },
            },
            Dog: {
              type: 'object',
              required: ['petType', 'breed'],
              properties: { petType: { type: 'string' }, breed: { type: 'string' } },
            },
          },
        },
      }),
      mode: 'singleFile',
      srcFileId: 'pets.json',
    });

    expect(await renderDeclaration(groups[0].groupedItems, 'Pet')).toBe([
      'export type Pet = (Cat & {',
      `    petType: "${catTag}";`,
      '}) | (Dog & {',
      `    petType: "${dogTag}";`,
      '});',
    ].join('\n'));
  });

  it.each(['object', 'intersection', 'reference mixin'] as const)(
    'omits fields directly in an inline %s',
    async (composition) => {
      const schema = {
        type: 'object',
        properties: {
          serverId: { type: 'string', readOnly: true },
          secret: { type: 'string', writeOnly: true },
          name: { type: 'string' },
        },
      };

      const inlineSchemas = {
        'object': schema,
        'intersection': {
          allOf: [
            { $ref: '#/components/schemas/Pet' },
            { type: 'object', required: ['serverId', 'secret'] },
          ],
        },
        'reference mixin': {
          $ref: '#/components/schemas/Pet',
          type: 'object',
          properties: { name: { type: 'string' } },
        },
      };

      const content = { 'application/json': { schema: inlineSchemas[composition] } };

      const groups = await jsonSchemaToTypescript({
        jsoncTextData: JSON.stringify({
          openapi: composition === 'reference mixin' ? '3.1.0' : '3.0.3',
          info: { title: 'Pets API', version: '1.0.0' },
          paths: {
            '/pets': {
              post: {
                operationId: 'savePet',
                parameters: [{
                  name: 'token',
                  in: 'query',
                  schema: { type: 'string', writeOnly: true },
                }, {
                  name: 'offset',
                  in: 'query',
                  schema: { type: 'integer' },
                }],
                requestBody: { content },
                responses: { '200': { description: 'Saved pet', content } },
              },
            },
          },
          ...(composition !== 'object' && {
            components: {
              schemas: {
                BasePet: schema,
                Pet: {
                  allOf: [
                    { $ref: '#/components/schemas/BasePet' },
                    { type: 'object', properties: { extra: { type: 'string' } } },
                  ],
                },
              },
            },
          }),
        }),
        mode: 'singleFile',
        srcFileId: 'pets.json',
      });

      const { groupedItems } = groups[0];
      const request = await renderDeclaration(groupedItems, 'RequestSavePet');
      const response = await renderDeclaration(groupedItems, 'ResponseSavePet');
      const query = await renderDeclaration(groupedItems, 'QueryParametersSavePet');

      const inputField = 'secret';
      const outputField = 'serverId';

      expect(request).toContain(`${inputField}?: string;`);
      expect(request).not.toMatch(new RegExp(String.raw`\b${outputField}\??:`));
      expect(request).toContain('name?: string;');
      expect(response).toContain(`${outputField}?: string;`);
      expect(response).not.toMatch(new RegExp(String.raw`\b${inputField}\??:`));
      expect(response).toContain('name?: string;');
      expect(query).toBe([
        'export interface QueryParametersSavePet {',
        '    token?: string;',
        '    offset?: number;',
        '}',
      ].join('\n'));
      expect(groupedItems.map(({ identifierName }) => identifierName))
        .not.toEqual(expect.arrayContaining([
          expect.stringMatching(/^QueryParametersSavePet(?:Writable|Readable)$/),
        ]));
    },
  );

  it.each([
    {
      scenario: 'an inline reference with a direct omission',
      schema: {
        $ref: '#/components/schemas/Base',
        type: 'object',
        properties: {
          id: { type: 'string', readOnly: true },
          extra: { type: 'string' },
        },
      },
      expected: ['{', '    extra?: string;', '    name: string;', '}'].join('\n'),
    },
    {
      scenario: 'an inline reference with an omitted override as its only property',
      schema: {
        $ref: '#/components/schemas/Base',
        type: 'object',
        properties: { id: { type: 'string', readOnly: true } },
      },
      expected: ['{', '    name: string;', '}'].join('\n'),
    },
    {
      scenario: 'a required field redeclared alongside an inherited omission',
      schema: {
        $ref: '#/components/schemas/Secret',
        type: 'object',
        properties: { name: { type: 'string' } },
      },
      expected: ['{', '    name: string;', '}'].join('\n'),
    },
    {
      scenario: 'a terminal reference whose only property is omitted',
      schema: {
        $ref: '#/components/schemas/Token',
        type: 'object',
        required: ['token'],
      },
      expected: ['{', '    [key: string]: never;', '}'].join('\n'),
    },
    {
      scenario: 'a terminal allOf with only an omitted reference',
      schema: { allOf: [{ $ref: '#/components/schemas/Token' }] },
      expected: ['{', '    [key: string]: never;', '}'].join('\n'),
    },
    {
      scenario: 'an omitted reference alongside a required sibling',
      schema: {
        allOf: [
          { $ref: '#/components/schemas/Token' },
          {
            type: 'object',
            properties: { name: { type: 'string' } },
            required: ['name'],
          },
        ],
      },
      expected: ['{} & {', '    name: string;', '}'].join('\n'),
    },
    {
      scenario: 'an empty outer mixin with a named allOf base',
      schema: {
        type: 'object',
        properties: { token: { type: 'string', readOnly: true } },
        allOf: [{ $ref: '#/components/schemas/Base' }],
      },
      expected: 'Base',
    },
  ])('preserves unaffected request fields in $scenario', async ({ schema, expected }) => {
    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: '3.1.0',
        info: { title: 'Pets API', version: '1.0.0' },
        paths: {
          '/pets': {
            post: {
              operationId: 'savePet',
              requestBody: { content: { 'application/json': { schema } } },
              responses: { 204: { description: 'Saved pet' } },
            },
          },
        },
        components: {
          schemas: {
            Base: {
              type: 'object',
              required: ['name'],
              properties: { id: { type: 'string' }, name: { type: 'string' } },
            },
            Token: {
              type: 'object',
              properties: { token: { type: 'string', readOnly: true } },
            },
            Secret: {
              type: 'object',
              required: ['name'],
              properties: {
                name: { type: 'string' },
                token: { type: 'string', readOnly: true },
              },
            },
          },
        },
      }),
      mode: 'singleFile',
      srcFileId: 'pets.json',
    });

    const request = await renderDeclaration(groups[0].groupedItems, 'RequestSavePet');

    expect(request).toBe([
      'export type RequestSavePet<TContentType extends "application/json"',
      '= "application/json"> = TContentType extends "application/json"',
      `? ${expected} : never;`,
    ].join(' '));
  });

  it.each(['structure', 'intersection'] as const)(
    'keeps an untouched named %s as a dependency in an inline projection',
    async (kind) => {
      const schema = {
        allOf: [
          {
            $ref: '#/components/schemas/Pet',
            type: 'object',
            properties: { serverId: { type: 'string', readOnly: true } },
          },
          { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] },
        ],
      };

      const groups = await jsonSchemaToTypescript({
        jsoncTextData: JSON.stringify({
          openapi: '3.1.0',
          info: { title: 'Pets API', version: '1.0.0' },
          paths: {
            '/pets': {
              post: {
                operationId: 'savePet',
                requestBody: { content: { 'application/json': { schema } } },
                responses: { 204: { description: 'Saved pet' } },
              },
            },
          },
          components: {
            schemas: {
              Pet: {
                allOf: [
                  { $ref: '#/components/schemas/Identified' },
                  { $ref: '#/components/schemas/Tagged' },
                ],
              },
              Identified: {
                type: 'object',
                properties: {
                  serverId: { type: 'string' },
                  alias: { type: 'string' },
                },
              },
              TagLabel: {
                type: 'object',
                properties: { tag: { type: 'string' } },
              },
              Tagged: kind === 'structure'
                ? { type: 'object', properties: { tag: { type: 'string' } } }
                : { allOf: [
                    { $ref: '#/components/schemas/TagLabel' },
                    { type: 'object', properties: { active: { type: 'boolean' } } },
                  ] },
            },
          },
        }),
        mode: 'separateFiles',
        srcFileId: 'pets.json',
      });

      const request = groups.find(({ fileName }) => fileName === 'save-pet/request-save-pet.ts');
      const tagged = groups.find(({ fileName }) => fileName === 'save-pet/tagged.ts');

      expect(tagged).toBeDefined();
      expect(request?.relatedGroups).toContain(tagged);

      const requestSource = await request?.toString();

      expect(requestSource).toContain(`import type { Tagged } from './tagged';`);
      expect(requestSource).toMatch(/&\s*Tagged\b/);
      expect(requestSource).toContain('alias?: string;');
      expect(requestSource).toContain('name: string;');
      expect(requestSource).not.toContain('serverId');
      expect(requestSource).not.toContain('tag?:');
      await expectCompiles(groups, [
        `import type { RequestSavePet } from './save-pet/request-save-pet';`,
        'const request: RequestSavePet = { name: "Pet", tag: "adopted" };',
        'export const selectedTag = request.tag;',
      ].join('\n'));
    },
  );

  it.each(['singleFile', 'separateFiles'] as const)(
    'uses the global utility when a component shadows Omit in %s mode',
    async (mode) => {
      const model = {
        type: 'object',
        properties: {
          id: { type: 'string', writeOnly: true },
          name: { type: 'string' },
        },
      };

      const groups = await jsonSchemaToTypescript({
        jsoncTextData: JSON.stringify({
          openapi: '3.1.0',
          info: { title: 'Pets API', version: '1.0.0' },
          paths: {
            '/pets': {
              get: {
                operationId: 'getPet',
                responses: {
                  '200': {
                    description: 'Pet',
                    content: {
                      'application/json': {
                        schema: { $ref: '#/components/schemas/Pet' },
                      },
                      'text/json': { schema: { $ref: '#/components/schemas/Omit' } },
                    },
                  },
                },
              },
            },
          },
          components: { schemas: { Pet: model, Omit: model } },
        }),
        mode,
        srcFileId: 'pets.json',
      });

      const files = await Promise.all(groups.map((group) => group.toString()));
      const output = files.join('\n');
      const utility = mode === 'singleFile' ? 'globalThis.Omit' : 'Omit';

      expect(output).toContain('export interface Omit {');
      expect(output).toContain(
        `export type OmitReadable = globalThis.Omit<Omit, 'id'>;`,
      );
      expect(output).toContain(
        `export type PetReadable = ${utility}<Pet, 'id'>;`,
      );
    },
  );

  it.each(['singleFile', 'separateFiles'] as const)(
    'compiles empty and composed requests alongside a Record model in %s mode',
    async (mode) => {
      const record = { $ref: '#/components/schemas/Record' };

      const omittedId = {
        type: 'object',
        properties: { id: { type: 'string', readOnly: true } },
      };

      const composed = {
        allOf: [
          { ...record, ...omittedId },
          {
            type: 'object',
            required: ['name'],
            properties: { name: { type: 'string' } },
          },
        ],
      };

      const content = {
        'application/json': { schema: omittedId },
        'application/record+json': { schema: record },
        'application/composed+json': { schema: composed },
      };

      const groups = await jsonSchemaToTypescript({
        jsoncTextData: JSON.stringify({
          openapi: '3.1.0',
          info: { title: 'Pets API', version: '1.0.0' },
          paths: {
            '/pets': {
              post: {
                operationId: 'savePet',
                requestBody: { content },
                responses: { 204: { description: 'Saved pet' } },
              },
            },
          },
          components: {
            schemas: {
              Record: {
                type: 'object',
                required: ['id'],
                properties: { id: { type: 'string' } },
              },
            },
          },
        }),
        mode,
        srcFileId: 'pets.json',
      });

      const modulePath = mode === 'singleFile'
        ? './types'
        : './save-pet/request-save-pet';

      await expectCompiles(groups, `import type { RequestSavePet } from '${modulePath}';

type Empty = RequestSavePet<'application/json'>;
type Named = RequestSavePet<'application/record+json'>;
type Composed = RequestSavePet<'application/composed+json'>;

const empty: Empty = {};
const record: Named = { id: '1' };
const composed: Composed = { name: 'Rex' };

type Reject<T extends false> = T;
type NoId = Reject<{ id: string } extends Empty ? true : false>;
type NoText = Reject<string extends Empty ? true : false>;
type NoInheritedId = Reject<'id' extends keyof Composed ? true : false>;
type NameRequired = Reject<{} extends Composed ? true : false>;`);
    },
  );

  it.each(['singleFile', 'separateFiles'] as const)(
    'projects nested references, arrays and cycles by direction in %s mode',
    async (mode) => {
      const credentials = {
        type: 'object',
        required: ['id', 'password', 'name'],
        properties: {
          id: { type: 'string', readOnly: true },
          password: { type: 'string', writeOnly: true },
          name: { type: 'string' },
        },
      };

      const team = { $ref: '#/components/schemas/Team' };
      const member = { $ref: '#/components/schemas/Member' };

      const content = {
        'application/json': { schema: team },
        'application/batch+json': { schema: { type: 'array', items: member } },
      };

      const groups = await jsonSchemaToTypescript({
        jsoncTextData: JSON.stringify({
          openapi: '3.1.0',
          info: { title: 'Teams API', version: '1.0.0' },
          paths: {
            '/teams': {
              post: {
                operationId: 'saveTeam',
                requestBody: { content },
                responses: { 200: { description: 'Saved team', content } },
              },
            },
            '/members': {
              post: {
                operationId: 'saveMember',
                requestBody: { content: { 'application/json': { schema: member } } },
                responses: { 204: { description: 'Saved member' } },
              },
            },
          },
          components: {
            schemas: {
              Team: {
                type: 'object',
                required: ['members', 'owner'],
                properties: {
                  members: { $ref: '#/components/schemas/Members' },
                  owner: member,
                },
              },
              Members: { type: 'array', items: { type: 'array', items: member } },
              Member: {
                type: 'object',
                required: ['credentials', 'history'],
                properties: {
                  credentials: { $ref: '#/components/schemas/Credentials' },
                  history: { type: 'array', items: credentials },
                  team,
                  createdAt: { type: 'string', readOnly: true },
                  inviteCode: { type: 'string', writeOnly: true },
                },
              },
              Credentials: credentials,
            },
          },
        }),
        mode,
        srcFileId: 'teams.json',
      });

      const memberType = mode === 'singleFile'
        ? 'TeamsApi.SaveMemberEndpoint.Lib.Member'
        : 'TeamsApi.Lib.Member';

      const rootPath = mode === 'singleFile' ? './types' : './index';
      const requestPath = mode === 'singleFile' ? './types' : './save-team/request-save-team';
      const responsePath = mode === 'singleFile' ? './types' : './save-team/response-save-team';

      await expectCompiles(groups, `import type { RequestSaveTeam } from '${requestPath}';
import type { ResponseSaveTeam } from '${responsePath}';
import type { TeamsApi } from '${rootPath}';

type Input = RequestSaveTeam<'application/json'>;
type Output = ResponseSaveTeam<200, 'application/json'>;
type BatchInput = RequestSaveTeam<'application/batch+json'>[number];
type BatchOutput = ResponseSaveTeam<200, 'application/batch+json'>[number];
type Check<T extends true> = T;
type SameKeys<T, Keys extends string> = [keyof T, Keys] extends [Keys, keyof T] ? true : false;

type Shared = 'credentials' | 'history' | 'team';
type Source = Check<SameKeys<TeamsApi.Lib.Team['owner'], Shared | 'createdAt' | 'inviteCode'>>;
type OriginalMember = Check<SameKeys<${memberType}, Shared | 'createdAt' | 'inviteCode'>>;
type InputOwner = Check<SameKeys<Input['owner'], Shared | 'inviteCode'>>;
type OutputOwner = Check<SameKeys<Output['owner'], Shared | 'createdAt'>>;

type Writable = 'password' | 'name';
type Readable = 'id' | 'name';
type RequestKeys = Check<SameKeys<Input['members'][number][number]['credentials'], Writable>>;
type ResponseKeys = Check<SameKeys<Output['members'][number][number]['credentials'], Readable>>;
type InlineRequest = Check<SameKeys<BatchInput['history'][number], Writable>>;
type InlineResponse = Check<SameKeys<BatchOutput['history'][number], Readable>>;
type ParentInput = Check<SameKeys<NonNullable<Input['owner']['team']>['owner']['credentials'], Writable>>;
type ParentOutput = Check<SameKeys<NonNullable<Output['owner']['team']>['owner']['credentials'], Readable>>;`);
    },
  );

  it.each([
    ['readOnly', 'Writable'],
    ['writeOnly', 'Readable'],
  ])('omits a %s object even if its nested fields have the same flag', async (flag, suffix) => {
    const content = {
      'application/json': { schema: { $ref: '#/components/schemas/Envelope' } },
    };

    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: '3.1.0',
        info: { title: 'Messages API', version: '1.0.0' },
        paths: {
          '/messages': {
            post: {
              operationId: 'saveMessage',
              requestBody: { content },
              responses: { 200: { description: 'Saved message', content } },
            },
          },
        },
        components: {
          schemas: {
            Envelope: {
              type: 'object',
              properties: {
                details: {
                  type: 'object',
                  [flag]: true,
                  properties: { value: { type: 'string', [flag]: true } },
                },
              },
            },
          },
        },
      }),
      mode: 'singleFile',
      srcFileId: 'messages.json',
    });

    const name = `Envelope${suffix}`;

    expect(await renderDeclaration(groups[0].groupedItems, name))
      .toBe(`export type ${name} = Omit<Envelope, "details">;`);
  });

  it('keeps OpenAPI access notes out of standalone JSON Schema', async () => {
    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        type: 'object',
        properties: {
          id: { type: 'string', readOnly: true },
          token: { type: 'string', writeOnly: true },
        },
      }),
      mode: 'singleFile',
      srcFileId: 'pet.json',
    });

    expect(await groups[0].toString()).toBe([
      'export interface Pet {',
      '  id?: string;',
      '  token?: string;',
      '}',
    ].join('\n'));
  });

  it('keeps an omitted input field out of a sibling allOf requirement', async () => {
    const schema = {
      allOf: [
        {
          type: 'object',
          properties: { id: { type: 'string', readOnly: true } },
        },
        {
          type: 'object',
          required: ['id', 'name'],
          properties: { name: { type: 'string' } },
        },
      ],
    };

    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: '3.0.3',
        info: { title: 'Pets API', version: '1.0.0' },
        paths: {
          '/pets': {
            post: {
              operationId: 'savePet',
              requestBody: { content: { 'application/json': { schema } } },
              responses: { 204: { description: 'Saved pet' } },
            },
          },
        },
      }),
      mode: 'singleFile',
      srcFileId: 'pets.json',
    });

    const request = await renderDeclaration(groups[0].groupedItems, 'RequestSavePet');

    expect(request).toContain('name: string;');
    expect(request).not.toMatch(/\bid\??:/);
    expect(request).not.toContain('[key: string]: never;');
  });

  it.each([false, true])('omits inherited fields with a reference mixin of %s', async (
    hasMixin,
  ) => {
    const content = {
      'application/json': { schema: { $ref: '#/components/schemas/Pet' } },
    };

    const pet = hasMixin
      ? {
          $ref: '#/components/schemas/BasePet',
          type: 'object',
          properties: { name: { type: 'string' } },
        }
      : {
          allOf: [
            { $ref: '#/components/schemas/BasePet' },
            { type: 'object', properties: { name: { type: 'string' } } },
          ],
        };

    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: hasMixin ? '3.1.0' : '3.0.3',
        info: { title: 'Pets API', version: '1.0.0' },
        paths: {
          '/pets': {
            post: {
              operationId: 'savePet',
              requestBody: { content },
              responses: { '200': { description: 'Saved pet', content } },
            },
          },
        },
        components: {
          schemas: {
            Pet: pet,
            BasePet: {
              type: 'object',
              properties: {
                id: { type: 'string', readOnly: true },
                secret: { type: 'string', writeOnly: true },
              },
            },
          },
        },
      }),
      mode: 'singleFile',
      srcFileId: 'pets.json',
    });

    const { groupedItems } = groups[0];

    expect(await renderDeclaration(groupedItems, 'PetWritable'))
      .toBe('export type PetWritable = Omit<Pet, "id">;');
    expect(await renderDeclaration(groupedItems, 'PetReadable'))
      .toBe('export type PetReadable = Omit<Pet, "secret">;');
  });

  it.each([
    '3.0.3',
    '3.1.0',
    '3.2.0',
  ])('renders a nullable type in OpenAPI %s', async (openapi) => {
    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi,
        info: { title: 'Labels API', version: '1.0.0' },
        paths: {
          '/label': {
            get: {
              operationId: 'getLabel',
              responses: {
                '200': {
                  description: 'Label',
                  content: {
                    'application/json': {
                      schema: { $ref: '#/components/schemas/Label' },
                    },
                  },
                },
              },
            },
          },
        },
        components: {
          schemas: {
            Label: { type: 'string', nullable: true },
          },
        },
      }),
      mode: 'singleFile',
      srcFileId: 'labels-api.json',
    });

    expect(await renderDeclaration(groups[0].groupedItems, 'Label'))
      .toBe('export type Label = null | string;');
  });

  it.each([
    {
      description: 'object',
      schema: { type: 'object', properties: { next: { $ref: '#' } } },
      expected: [
        'export type Label = null | {',
        '  next?: Label;',
        '};',
      ].join('\n'),
    },
    {
      description: 'composed object',
      schema: {
        type: 'object',
        properties: { next: { $ref: '#' } },
        anyOf: [{ type: 'object' }],
      },
      expected: [
        'export type Label = (null | {',
        '  next?: Label;',
        '}) &',
        '  Record<string, unknown>;',
      ].join('\n'),
    },
    {
      description: 'array',
      schema: { type: 'array', items: { $ref: '#' } },
      expected: 'export type Label = null | Label[];',
    },
  ])('keeps a recursive nullable $description in a single declaration', async ({
    schema,
    expected,
  }) => {
    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({ ...schema, nullable: true }),
      mode: 'separateFiles',
      srcFileId: 'label.json',
    });

    const [group] = groups;
    const declaration = await group?.toString();

    expect(groups).toHaveLength(1);
    expect(declaration?.trim()).toBe(expected);
  });

  it('renders a parameter referencing a hyphenated component name', async () => {
    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: '3.0.3',
        info: { title: 'Advisory API', version: '1.0.0' },
        paths: {
          '/advisories': {
            get: {
              operationId: 'listAdvisories',
              parameters: [{
                in: 'query',
                name: 'ecosystem',
                schema: {
                  $ref: '#/components/schemas/security-advisory-ecosystems',
                },
              }],
              responses: { '200': { description: 'OK' } },
            },
          },
        },
        components: {
          schemas: {
            'security-advisory-ecosystems': { type: 'string' },
          },
        },
      }),
      mode: 'singleFile',
      srcFileId: 'advisory-api.json',
    });

    expect(await renderDeclaration(
      groups[0].groupedItems,
      'QueryParametersListAdvisories',
    )).toBe(`export interface QueryParametersListAdvisories {
    ecosystem?: SecurityAdvisoryEcosystems;
}`);
  });

  it('renders namespaces and conditional request and response declarations', async () => {
    const groups = await jsonSchemaToTypescript({
      mode: 'singleFile',
      srcFilePath: fixturePath,
    });

    const items = groups[0].groupedItems;

    expect(items.find(({ identifierName }) => (
      identifierName === 'InventoryService'
    ))?.keySnippet).toBe('export namespace InventoryService');

    expect(await renderDeclaration(items, 'InventoryService')).toBe(
      `export namespace InventoryService {
    export namespace Inventory {
        /**
         * #### Original info
         *
         * - Path: \`/items/{itemId}\`
         * - Method: \`DELETE\`
         * - Operation ID: \`inventory/deleteItem\`
         * - Tags: \`Catalog\`
         */
        export namespace DeleteItem {
            export type Request = InventoryDeleteItem.Request;
            export type RequestHeaders = InventoryDeleteItem.RequestHeaders;
            export type Response<TCode extends 204 = 204> = InventoryDeleteItem.Response<TCode>;
            export type ResponseHeaders<TCode extends 204 = 204> = InventoryDeleteItem.ResponseHeaders<TCode>;
        }
        /**
         * #### Original info
         *
         * - Path: \`/items/{itemId}\`
         * - Method: \`GET\`
         * - Operation ID: \`inventory/getItem\`
         * - Tags: \`Catalog\`
         */
        export namespace GetItem {
            export type PathParameters = InventoryGetItem.PathParameters;
            export type QueryParameters = InventoryGetItem.QueryParameters;
            export type Response<TCode extends 200 | 404 = 200 | 404, TContentType extends "application/json" | "application/problem+json" = "application/json" | "application/problem+json"> = InventoryGetItem.Response<TCode, TContentType>;
            export type ResponseHeaders<TCode extends 200 | 404 = 200 | 404> = InventoryGetItem.ResponseHeaders<TCode>;
            /**
             * Flat list of all utility data types used by this OpenAPI declaration
             * and defined in the specification.
             */
            export namespace Lib {
                export type Item = InventoryGetItem.Lib.Item;
                export type Problem = InventoryGetItem.Lib.Problem;
            }
        }
        /**
         * #### Original info
         *
         * - Path: \`/items/{itemId}\`
         * - Method: \`POST\`
         * - Operation ID: \`inventory/createItem\`
         * - Tags: \`Catalog\`
         */
        export namespace CreateItem {
            export type Request<TContentType extends "application/json" | "text/plain" = "application/json" | "text/plain"> = InventoryCreateItem.Request<TContentType>;
            export type Response<TCode extends 201 = 201, TContentType extends "application/json" = "application/json"> = InventoryCreateItem.Response<TCode, TContentType>;
            /**
             * Flat list of all utility data types used by this OpenAPI declaration
             * and defined in the specification.
             */
            export namespace Lib {
                export type Item = InventoryCreateItem.Lib.Item;
            }
        }
    }
    /**
     * Flat list of all utility data types used by this OpenAPI declaration
     * and defined in the specification.
     *
     * These types are also available through nested namespace paths,
     * such as {@link Inventory.GetItem.Lib}.
     */
    export namespace Lib {
        export type Item = Inventory.CreateItem.Lib.Item;
        export type Problem = Inventory.GetItem.Lib.Problem;
    }
}`,
    );

    expect(await renderDeclaration(items, 'RequestInventoryCreateItem')).toBe(
      `export type RequestInventoryCreateItem<TContentType extends "application/json" | "text/plain" = "application/json" | "text/plain"> = TContentType extends "application/json" ? Item : TContentType extends "text/plain" ? string : never;`,
    );

    expect(await renderDeclaration(items, 'ResponseInventoryGetItem')).toBe(
      `export type ResponseInventoryGetItem<TCode extends 200 | 404 = 200 | 404, TContentType extends "application/json" | "application/problem+json" = "application/json" | "application/problem+json"> = TCode extends 200 ? TContentType extends "application/json" ? Item : never : TCode extends 404 ? TContentType extends "application/problem+json" ? Problem : never : unknown;`,
    );

    expect(await renderDeclaration(items, 'InventoryGetItem')).toBe(
      `/**
 * #### Original info
 *
 * - Path: \`/items/{itemId}\`
 * - Method: \`GET\`
 * - Operation ID: \`inventory/getItem\`
 * - Tags: \`Catalog\`
 */
export namespace InventoryGetItem {
    export type PathParameters = PathParametersInventoryGetItem;
    export type QueryParameters = QueryParametersInventoryGetItem;
    export type Response<TCode extends 200 | 404 = 200 | 404, TContentType extends "application/json" | "application/problem+json" = "application/json" | "application/problem+json"> = ResponseInventoryGetItem<TCode, TContentType>;
    export type ResponseHeaders<TCode extends 200 | 404 = 200 | 404> = ResponseHeadersInventoryGetItem<TCode>;
    /**
     * Flat list of all utility data types used by this OpenAPI declaration
     * and defined in the specification.
     */
    export namespace Lib {
        export type Item = __Item;
        export type Problem = __Problem;
    }
}`,
    );

    expect(await renderDeclaration(items, 'InventoryDeleteItem')).toBe(
      `/**
 * #### Original info
 *
 * - Path: \`/items/{itemId}\`
 * - Method: \`DELETE\`
 * - Operation ID: \`inventory/deleteItem\`
 * - Tags: \`Catalog\`
 */
export namespace InventoryDeleteItem {
    export type Request = RequestInventoryDeleteItem;
    export type RequestHeaders = RequestHeadersInventoryDeleteItem;
    export type Response<TCode extends 204 = 204> = ResponseInventoryDeleteItem<TCode>;
    export type ResponseHeaders<TCode extends 204 = 204> = ResponseHeadersInventoryDeleteItem<TCode>;
}`,
    );

    expect(await renderDeclaration(items, 'ResponseHeadersInventoryGetItem')).toBe(
      `export type ResponseHeadersInventoryGetItem<TCode extends 200 | 404 = 200 | 404> = TCode extends 200 ? {
    "X-Request-Id"?: string;
} : unknown;`,
    );

    expect(items.some(({ transitiveNode }) => (
      transitiveNode.type === 'contentTypeRecord'
      || transitiveNode.type === 'responseContentRecord'
    ))).toBe(false);
  });

  it('uses the source filename when the title is absent', async () => {
    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: '3.0.3',
        info: { version: '1.0.0' },
        paths: {
          '/ping': {
            get: {
              operationId: 'getPing',
              responses: { 200: { description: 'OK' } },
            },
          },
        },
      }),
      mode: 'separateFiles',
      srcFileId: 'oas3-title-absent.json',
    });

    const documentGroup = groups.find(({ groupedItems }) => (
      groupedItems.some(({ identifierName }) => (
        identifierName === 'Oas3TitleAbsent'
      ))
    ));

    expect(documentGroup?.fileName).toBe('index.ts');
    expect(groups.map(({ fileName }) => fileName)).toEqual([
      'index.ts',
      'get-ping/index.ts',
      'get-ping/response-get-ping.ts',
    ]);
    expect(await documentGroup?.toString()).toBe(`import type * as _GetPing from './get-ping';

export namespace Oas3TitleAbsent {
  export namespace GetPing {
    export type ResponseGetPing = _GetPing.ResponseGetPing;
  }
}

export type { Oas3TitleAbsent as default };`);
  });

  it('uses every operationId segment to keep declaration names distinct', async () => {
    const groups = await jsonSchemaToTypescript({
      mode: 'singleFile',
      srcFilePath: operationIdentitiesFixturePath,
    });

    expect(await groups[0].toString()).toBe(`export namespace DirectoryApi {
  export namespace Products {
    /**
     * #### Original info
     *
     * - Path: \`/products\`
     * - Method: \`GET\`
     * - Operation ID: \`products/list\`
     */
    export namespace List {
      export type Response = ProductsList.Response;
    }
  }
  export namespace Users {
    /**
     * #### Original info
     *
     * - Path: \`/users\`
     * - Method: \`GET\`
     * - Operation ID: \`users/list\`
     */
    export namespace List {
      export type Response = UsersList.Response;
    }
  }
}

/**
 * #### Original info
 *
 * - Path: \`/users\`
 * - Method: \`GET\`
 * - Operation ID: \`users/list\`
 */
export namespace UsersList {
  export type Response = ResponseUsersList;
}

export type ResponseUsersList = unknown;

/**
 * #### Original info
 *
 * - Path: \`/products\`
 * - Method: \`GET\`
 * - Operation ID: \`products/list\`
 */
export namespace ProductsList {
  export type Response = ResponseProductsList;
}

export type ResponseProductsList = unknown;`);
  });

  it('uses the shortest distinct tag suffix for document namespaces', async () => {
    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: '3.1.0',
        info: { title: 'Tagged API', version: '1.0.0' },
        paths: {
          '/advisories': {
            get: {
              operationId: 'security-advisories/list',
              tags: ['security-advisories.security-advisories'],
              responses: { 200: { description: 'Listed' } },
            },
          },
          '/alpha': {
            get: {
              operationId: 'shared/read',
              tags: ['alpha'],
              responses: { 200: { description: 'Read' } },
            },
          },
          '/beta': {
            get: {
              operationId: 'shared/write',
              tags: ['beta'],
              responses: { 200: { description: 'Written' } },
            },
          },
          '/north': {
            get: {
              operationId: 'common/read',
              tags: ['north.team'],
              responses: { 200: { description: 'Read' } },
            },
          },
          '/south': {
            get: {
              operationId: 'common/write',
              tags: ['south.team'],
              responses: { 200: { description: 'Written' } },
            },
          },
        },
      }),
      mode: 'singleFile',
      srcFileId: 'tagged-api.json',
    });

    expect(await renderDeclaration(
      groups[0].groupedItems,
      'TaggedApi',
    )).toBe(`export namespace TaggedApi {
    export namespace SecurityAdvisories {
        /**
         * #### Original info
         *
         * - Path: \`/advisories\`
         * - Method: \`GET\`
         * - Operation ID: \`security-advisories/list\`
         * - Tags: \`security-advisories.security-advisories\`
         */
        export namespace List {
            export type Response = SecurityAdvisoriesList.Response;
        }
    }
    export namespace AlphaShared {
        /**
         * #### Original info
         *
         * - Path: \`/alpha\`
         * - Method: \`GET\`
         * - Operation ID: \`shared/read\`
         * - Tags: \`alpha\`
         */
        export namespace Read {
            export type Response = SharedRead.Response;
        }
    }
    export namespace BetaShared {
        /**
         * #### Original info
         *
         * - Path: \`/beta\`
         * - Method: \`GET\`
         * - Operation ID: \`shared/write\`
         * - Tags: \`beta\`
         */
        export namespace Write {
            export type Response = SharedWrite.Response;
        }
    }
    export namespace NorthTeamCommon {
        /**
         * #### Original info
         *
         * - Path: \`/north\`
         * - Method: \`GET\`
         * - Operation ID: \`common/read\`
         * - Tags: \`north.team\`
         */
        export namespace Read {
            export type Response = CommonRead.Response;
        }
    }
    export namespace SouthTeamCommon {
        /**
         * #### Original info
         *
         * - Path: \`/south\`
         * - Method: \`GET\`
         * - Operation ID: \`common/write\`
         * - Tags: \`south.team\`
         */
        export namespace Write {
            export type Response = CommonWrite.Response;
        }
    }
}`);
  });

  it('exposes component schemas and resolves document Lib collisions', async () => {
    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: '3.1.0',
        info: { title: 'Context API', version: '1.0.0' },
        paths: {
          '/users/{username}/context': {
            get: {
              operationId: 'users-get-context-for-user',
              tags: ['Lib'],
              responses: {
                200: {
                  description: 'Context',
                  content: {
                    'application/json': {
                      schema: { $ref: '#/components/schemas/Hovercard' },
                    },
                  },
                },
              },
            },
          },
          '/health': {
            get: {
              operationId: 'getHealth',
              tags: ['LibApi'],
              responses: { 204: { description: 'Healthy' } },
            },
          },
        },
        components: {
          schemas: {
            Hovercard: {
              description: 'A user context card.',
              type: 'object',
              properties: {
                context: { type: 'string' },
                owner: { $ref: '#/components/schemas/User' },
              },
            },
            User: {
              description: 'The owner of a context card.',
              type: 'object',
              properties: { id: { type: 'integer' } },
            },
          },
        },
      }),
      mode: 'singleFile',
      srcFileId: 'context-api.json',
    });

    expect(await renderDeclaration(
      groups[0].groupedItems,
      'ContextApi',
    )).toBe(`export namespace ContextApi {
    export namespace Lib {
        /**
         * #### Original info
         *
         * - Path: \`/users/{username}/context\`
         * - Method: \`GET\`
         * - Operation ID: \`users-get-context-for-user\`
         * - Tags: \`Lib\`
         */
        export namespace UsersGetContextForUserEndpoint {
            export type Response<TCode extends 200 = 200, TContentType extends "application/json" = "application/json"> = UsersGetContextForUser.Response<TCode, TContentType>;
            /**
             * Flat list of all utility data types used by this OpenAPI declaration
             * and defined in the specification.
             */
            export namespace Lib {
                /**
                 * A user context card.
                 */
                export type Hovercard = UsersGetContextForUser.Lib.Hovercard;
                /**
                 * The owner of a context card.
                 */
                export type User = UsersGetContextForUser.Lib.User;
            }
        }
    }
    export namespace LibApi {
        /**
         * #### Original info
         *
         * - Path: \`/health\`
         * - Method: \`GET\`
         * - Operation ID: \`getHealth\`
         * - Tags: \`LibApi\`
         */
        export namespace GetHealthEndpoint {
            export type Response = GetHealth.Response;
        }
    }
    /**
     * Flat list of all utility data types used by this OpenAPI declaration
     * and defined in the specification.
     *
     * These types are also available through nested namespace paths,
     * such as {@link Lib.UsersGetContextForUserEndpoint.Lib}.
     */
    export namespace LibApi1 {
        /**
         * A user context card.
         */
        export type Hovercard = Lib.UsersGetContextForUserEndpoint.Lib.Hovercard;
        /**
         * The owner of a context card.
         */
        export type User = Lib.UsersGetContextForUserEndpoint.Lib.User;
    }
}`);

    expect(await renderDeclaration(
      groups[0].groupedItems,
      'UsersGetContextForUser',
    )).toBe(`/**
 * #### Original info
 *
 * - Path: \`/users/{username}/context\`
 * - Method: \`GET\`
 * - Operation ID: \`users-get-context-for-user\`
 * - Tags: \`Lib\`
 */
export namespace UsersGetContextForUser {
    export type Response<TCode extends 200 = 200, TContentType extends "application/json" = "application/json"> = ResponseUsersGetContextForUser<TCode, TContentType>;
    /**
     * Flat list of all utility data types used by this OpenAPI declaration
     * and defined in the specification.
     */
    export namespace Lib {
        /**
         * A user context card.
         */
        export type Hovercard = __Hovercard;
        /**
         * The owner of a context card.
         */
        export type User = __User;
    }
}`);
  });

  it('places operations and shared schemas in their narrowest directories', async () => {
    const transformedPaths: string[] = [];

    const groups = await jsonSchemaToTypescript({
      mode: 'separateFiles',
      srcFilePath: fileLayoutFixturePath,
      typescriptVisitorOptions: {
        transformFilePath: (filePath) => {
          transformedPaths.push(filePath);

          return posix.join('generated', filePath);
        },
      },
    });

    const fileEntries = groups.flatMap(({ fileName, groupedItems }) => {
      const identifierName = groupedItems[0]?.identifierName;

      return identifierName ? [[identifierName, fileName]] : [];
    });

    const filesByName = Object.fromEntries(fileEntries);

    expect(filesByName).toEqual({
      CommerceApi: 'generated/index.ts',
      ResponseGetHealth: 'generated/get-health/response-get-health.ts',
      ResponseGetReport: 'generated/analytics/response-get-report.ts',
      Report: 'generated/analytics/report.ts',
      ResponseGetCatalog: 'generated/catalog/get/response-get-catalog.ts',
      ResponseListItems: 'generated/catalog/list-items/response-list-items.ts',
      ResponseGetItem: 'generated/catalog/get-item/response-get-item.ts',
      ItemError: 'generated/catalog/get-item/item-error.ts',
      Item: 'generated/catalog/_common/item.ts',
      Address: 'generated/catalog/_common/address.ts',
      SharedMetadata: 'generated/_common/shared-metadata.ts',
      SharedCode: 'generated/_common/shared-code.ts',
    });

    expect(groups.map(({ fileName }) => fileName)).toEqual(expect.arrayContaining([
      'generated/get-health/index.ts',
      'generated/analytics/index.ts',
      'generated/catalog/get/index.ts',
      'generated/catalog/list-items/index.ts',
      'generated/catalog/get-item/index.ts',
    ]));

    expect(transformedPaths).toContain('catalog/get-item/index.ts');
    expect(transformedPaths).toContain('catalog/get/index.ts');
    expect(transformedPaths).not.toContain('catalog/catalog/index.ts');
    expect(transformedPaths).toContain('_common/shared-metadata.ts');

    const itemGroup = groups.find(({ fileName }) => (
      fileName === filesByName['Item']
    ));

    expect(await itemGroup?.toString()).toBe(`import type { Address } from './address';
import type { SharedMetadata } from '../../_common/shared-metadata';

export interface Item {
  id: string;
  address?: Address;
  metadata?: SharedMetadata;
}`);
  });

  it('uses operation breadcrumbs before HTTP paths for file scopes', async () => {
    const groups = await jsonSchemaToTypescript({
      mode: 'separateFiles',
      srcFilePath: operationBreadcrumbsFixturePath,
    });

    expect(groups.map(({ fileName }) => fileName)).toEqual(expect.arrayContaining([
      'actions/delete-artifact/index.ts',
      'actions/delete-request/index.ts',
      'actions/delete/index.ts',
      'health/by-cluster-id/index.ts',
      'health/status/index.ts',
    ]));

    const artifactGroup = groups.find(({ groupedItems }) => (
      groupedItems.some(({ identifierName }) => identifierName === 'Artifact')
    ));

    expect(artifactGroup?.fileName).toBe('actions/_common/artifact.ts');
  });

  it('uses a custom common directory name at the shared scope', async () => {
    const getCommonDirectoryName = jest.fn((
      path: string[],
      _otherDirectoriesAtParent: string[],
    ) => (path.length ? '_shared' : '_root-shared'));

    const groups = await jsonSchemaToTypescript({
      mode: 'separateFiles',
      srcFilePath: operationBreadcrumbsFixturePath,
      typescriptVisitorOptions: { getCommonDirectoryName },
    });

    const artifactGroup = groups.find(({ groupedItems }) => (
      groupedItems.some(({ identifierName }) => (
        identifierName === 'Artifact'
      ))
    ));

    expect(artifactGroup?.fileName).toBe('actions/_shared/artifact.ts');
    expect(getCommonDirectoryName).toHaveBeenCalledWith(
      ['actions'],
      expect.arrayContaining([
        'delete',
        'delete-artifact',
        'delete-request',
      ]),
    );
  });

  it('places exclusive event components beside their direct consumer', async () => {
    const groups = await jsonSchemaToTypescript({
      mode: 'separateFiles',
      srcFilePath: eventComponentsFixturePath,
    });

    const fileEntries = groups.flatMap(({ fileName, groupedItems }) => (
      groupedItems.flatMap(({ identifierName }) => (
        identifierName ? [[identifierName, fileName]] : []
      ))
    ));

    expect(Object.fromEntries(fileEntries)).toEqual({
      ActivityApi: 'index.ts',
      ResponseListEvents: 'activity/response-list-events.ts',
      Event: 'activity/event.ts',
      Actor: 'activity/actor.ts',
      CommitCommentEvent: 'activity/commit-comment-event.ts',
      ForkEvent: 'activity/fork-event.ts',
    });

    expect(groups.map(({ fileName }) => fileName)).toContain('activity/index.ts');

    const eventGroup = groups.find(({ groupedItems }) => (
      groupedItems.some(({ identifierName }) => (
        identifierName === 'Event'
      ))
    ));

    expect(await eventGroup?.toString()).toBe(`import type { Actor } from './actor';
import type { CommitCommentEvent } from './commit-comment-event';
import type { ForkEvent } from './fork-event';

export interface Event {
  actor?: Actor;
  payload?: CommitCommentEvent | ForkEvent;
}`);
  });

  it('compacts a lone component child beside its response consumer', async () => {
    const groups = await jsonSchemaToTypescript({
      mode: 'separateFiles',
      srcFilePath: arrayResponseComponentsFixturePath,
    });

    const filesByName = Object.fromEntries(groups.flatMap(({
      fileName,
      groupedItems,
    }) => (
      groupedItems.flatMap(({ identifierName }) => (
        identifierName ? [[identifierName, fileName]] : []
      ))
    )));

    expect(filesByName).toEqual({
      ActivityApi: 'index.ts',
      ResponseActivityGetApiRequests: 'activity/response-activity-get-api-requests.ts',
      ActivityGetApiRequestsResponse: 'activity/activity-get-api-requests-response.ts',
      ApiRequest: 'activity/api-request.ts',
    });

    expect(groups.map(({ fileName }) => fileName)).toContain('activity/index.ts');

    const responseGroup = groups.find(({ groupedItems }) => (
      groupedItems.some(({ identifierName }) => (
        identifierName === 'ActivityGetApiRequestsResponse'
      ))
    ));

    expect(await responseGroup?.toString()).toBe(`import type { ApiRequest } from './api-request';

export type ActivityGetApiRequestsResponse = ApiRequest[];`);
  });

  it('moves a schema shared across tags into common', async () => {
    const schema = { $ref: '#/components/schemas/Shared' };

    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: '3.1.0',
        info: { title: 'Shared API', version: '1.0.0' },
        paths: {
          '/shared': {
            get: {
              operationId: 'readShared',
              tags: ['Readers'],
              responses: {
                200: {
                  description: 'Shared item',
                  content: { 'application/json': { schema } },
                },
              },
            },
            post: {
              operationId: 'writeShared',
              tags: ['Writers'],
              requestBody: {
                content: { 'application/json': { schema } },
              },
              responses: { 204: { description: 'Saved' } },
            },
          },
        },
        components: {
          schemas: {
            Shared: {
              type: 'object',
              properties: { id: { type: 'string' } },
            },
          },
        },
      }),
      mode: 'separateFiles',
      srcFileId: 'shared-api.json',
    });

    const sharedGroup = groups.find(({ groupedItems }) => (
      groupedItems.some(({ identifierName }) => identifierName === 'Shared')
    ));

    expect(sharedGroup?.fileName).toBe('_common/shared.ts');
    expect(await sharedGroup?.toString()).toBe(`export interface Shared {
  id?: string;
}`);
  });

  it('keeps JSON Schema declarations at the root without OpenAPI nodes', async () => {
    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        title: 'Plain Object',
        type: 'object',
        properties: { id: { type: 'string' } },
      }),
      mode: 'separateFiles',
      srcFileId: 'plain-object.json',
    });

    expect(groups.map(({ fileName }) => fileName)).toEqual([
      'plain-object.ts',
    ]);
  });

  it('compiles separate files with verbatim module syntax', async () => {
    const groups = await jsonSchemaToTypescript({
      mode: 'separateFiles',
      srcFilePath: fixturePath,
    });

    const documentGroup = groups.find(({ groupedItems }) => (
      groupedItems.some(({ identifierName }) => (
        identifierName === 'InventoryService'
      ))
    ));

    expect(documentGroup?.fileName).toBe('index.ts');
    expect(documentGroup?.groupedItems[0]?.dependencies).toEqual([]);
    expect(await documentGroup?.groupedItems[0]?.toString()).toContain(
      'export type ResponseInventoryGetItem',
    );
    expect(groups.find(({ fileName }) => (
      fileName === 'catalog/_common/item.ts'
    ))).toBeDefined();
    expect(await groups.find(({ fileName }) => (
      fileName === 'catalog/get-item/response-headers-inventory-get-item.ts'
    ))?.toString()).toBe(
      `export type ResponseHeadersInventoryGetItem<TCode extends 200 | 404 = 200 | 404> =
  TCode extends 200
    ? {
        'X-Request-Id'?: string;
      }
    : unknown;`,
    );

    const operationBarrel = groups.find(({ fileName }) => (
      fileName === 'catalog/get-item/index.ts'
    ));

    expect(operationBarrel?.groupedItems).toEqual([]);
    expect(operationBarrel?.relatedGroups?.map(({ fileName }) => fileName)).toEqual([
      'catalog/get-item/response-inventory-get-item.ts',
      'catalog/get-item/response-headers-inventory-get-item.ts',
      'catalog/get-item/problem.ts',
      'catalog/get-item/query-parameters-inventory-get-item.ts',
      'catalog/get-item/path-parameters-inventory-get-item.ts',
    ]);
    expect(await operationBarrel?.toString()).toBe(`export type { ResponseInventoryGetItem } from './response-inventory-get-item';
export type {
  ResponseHeadersInventoryGetItem,
} from './response-headers-inventory-get-item';
export type { Problem } from './problem';
export type {
  QueryParametersInventoryGetItem,
} from './query-parameters-inventory-get-item';
export type {
  PathParametersInventoryGetItem,
} from './path-parameters-inventory-get-item';`);

    const usageSource = `import type InventoryService from './index';
import type { RequestInventoryCreateItem } from './catalog/create-item/request-inventory-create-item';
import type { ResponseInventoryGetItem } from './catalog/get-item/response-inventory-get-item';

const jsonRequest: RequestInventoryCreateItem<'application/json'> = { id: 'item-1' };
const textRequest: RequestInventoryCreateItem<'text/plain'> = 'item-1';
const notFound: ResponseInventoryGetItem<404, 'application/problem+json'> = {
  detail: 'Missing',
};
const found: InventoryService.Catalog.GetItem.ResponseInventoryGetItem<
  200,
  'application/json'
> = jsonRequest;
const missingHeaders: InventoryService.Catalog.GetItem.ResponseHeadersInventoryGetItem<
  404
> = {};
const item: InventoryService.Lib.Item = jsonRequest;
const problem: InventoryService.Catalog.GetItem.Problem = {
  detail: 'Missing',
};

// @ts-expect-error text/plain requests are strings.
const invalid: RequestInventoryCreateItem<'text/plain'> = jsonRequest;

void [textRequest, notFound, found, missingHeaders, item, problem, invalid];`;

    await expectCompiles(groups, usageSource);
  });

  it('keeps a declaration named Index and supports numeric OpenAPI paths', async () => {
    const response = {
      description: 'Version index',
      content: {
        'application/json': { schema: { $ref: '#/components/schemas/Index' } },
      },
    };
    const groups = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        openapi: '3.0.3',
        info: { title: 'Versions', version: '1.0.0' },
        paths: {
          '/2024': { get: { responses: { 200: response } } },
          '/latest': { get: { responses: { 200: response } } },
        },
        components: { schemas: { Index: { type: 'string' } } },
      }),
      mode: 'separateFiles',
      srcFileId: 'versions.json',
    });

    const document = groups.find(({ fileName }) => fileName === 'index.ts');
    const index = groups.find(({ fileName }) => fileName === '_common/index.ts');
    const barrel = groups.find(({ fileName }) => fileName === '_common/barrel.ts');

    expect(await document?.toString()).toContain('export namespace _2024 {');
    expect(await index?.toString()).toBe('export type Index = string;');
    expect(await barrel?.toString()).toBe('export type { Index } from \'./index\';');
    expect(barrel?.relatedGroups).toEqual([index]);
    expect(document?.relatedGroups).toContain(barrel);
  });
});
