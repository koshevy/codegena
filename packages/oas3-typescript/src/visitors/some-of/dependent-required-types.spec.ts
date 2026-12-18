import type { SchemaObject } from '@codegena/oas3-core/json-schema';
import {
  createCompilerHost,
  createProgram,
  createSourceFile,
  getPreEmitDiagnostics,
  ScriptTarget,
} from 'typescript';

import { jsonSchemaToTypescript } from '../../json-schema-to-typescript';

const compilerTimeout = 30_000;

const base = {
  properties: { id: { type: 'string' } },
  type: 'object',
} satisfies SchemaObject;

interface DependentRequiredCase {
  dependentRequired: Record<string, string[]>;
  extraSchema?: SchemaObject & { $defs?: Record<string, SchemaObject> };
  /**
   * Dependencies of the `allOf` member from `extraSchema`.
   */
  memberDependentRequired?: Record<string, string[]>;
  names: string[];
  title: string;
}

// Optional string properties allow each combination to be checked independently.
const cases: DependentRequiredCase[] = [
  { title: 'one dependency', names: ['a', 'b'], dependentRequired: { a: ['b'] } },
  {
    title: 'independent dependencies',
    names: ['a', 'b', 'c', 'd'],
    dependentRequired: { a: ['b'], c: ['d'] },
  },
  {
    title: 'three independent dependencies',
    names: ['a', 'b', 'c', 'd', 'e', 'f'],
    dependentRequired: { a: ['b'], c: ['d'], e: ['f'] },
  },
  {
    title: 'a shared dependency',
    names: ['a', 'b', 'c'],
    dependentRequired: { a: ['b'], c: ['b'] },
  },
  {
    title: 'a chain',
    names: ['a', 'b', 'c'],
    dependentRequired: { a: ['b'], b: ['c'] },
  },
  {
    title: 'mutual dependencies',
    names: ['a', 'b'],
    dependentRequired: { a: ['b'], b: ['a'] },
  },
  {
    title: 'a cycle',
    names: ['a', 'b', 'c'],
    dependentRequired: { a: ['b'], b: ['c'], c: ['a'] },
  },
  {
    title: 'overlapping lists',
    names: ['a', 'b', 'c', 'd'],
    dependentRequired: { a: ['b', 'c'], b: ['d'], d: ['c'] },
  },
  {
    title: 'independent dependencies next to a reference',
    names: ['a', 'b', 'c', 'd'],
    dependentRequired: { a: ['b'], c: ['d'] },
    extraSchema: { $defs: { Base: base }, $ref: '#/$defs/Base' },
  },
  {
    title: 'independent dependencies next to allOf',
    names: ['a', 'b', 'c', 'd'],
    dependentRequired: { a: ['b'], c: ['d'] },
    extraSchema: { $defs: { Base: base }, allOf: [{ $ref: '#/$defs/Base' }] },
  },
  {
    title: 'independent dependencies with extra keys',
    names: ['a', 'b', 'c', 'd'],
    dependentRequired: { a: ['b'], c: ['d'] },
    extraSchema: { additionalProperties: { type: 'string' } },
  },
  {
    title: 'independent dependencies in two allOf members',
    names: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'],
    dependentRequired: { a: ['b'], c: ['d'] },
    memberDependentRequired: { e: ['f'], g: ['h'] },
  },
];

describe('dependentRequired types', () => {
  it.each(cases)('should accept exactly the valid objects for $title', async ({
    dependentRequired,
    extraSchema,
    memberDependentRequired,
    names,
  }) => {
    const properties = Object.fromEntries(
      names.map((name) => [name, { type: 'string' }]),
    );

    const [group] = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify({
        ...extraSchema,
        ...memberDependentRequired && {
          allOf: [{
            dependentRequired: memberDependentRequired,
            properties,
            type: 'object',
          }],
        },
        dependentRequired,
        properties,
        type: 'object',
      }),
      mode: 'singleFile',
      rootSchemaTypeName: 'Example',
      srcFileId: 'dependent-required.json',
    });

    const declarations = await group.toString();
    const samples = getSubsets(names);
    const source = [
      ...samples.map((sample, index) => (
        `const sample${index}: Example = ${toObjectLiteral(sample)};`
      )),
      declarations,
    ].join('\n');

    const invalidLines = getErrorLines(source);
    const rejected = samples.filter((_sample, index) => invalidLines.has(index));

    const rules = Object.entries({ ...dependentRequired, ...memberDependentRequired });

    const expected = samples.filter((sample) => (
      rules.some(([name, required]) => (
        sample.includes(name) && required.some((other) => !sample.includes(other))
      ))
    ));

    expect(rejected).toEqual(expected);
    expect([...invalidLines].every((line) => line < samples.length)).toBe(true);
  }, compilerTimeout);

  const textProperty = { type: 'string' } as const;
  const dependency = (name: string): SchemaObject => ({
    type: 'object',
    properties: { a: textProperty, [name]: textProperty },
    dependentRequired: { a: [name] },
  });

  const dependentCondition = {
    ...dependency('b'),
    properties: { a: textProperty, b: textProperty, c: textProperty, d: textProperty },
    if: { required: ['b'] },
    then: { required: ['c'] },
    else: { required: ['d'] },
  };

  it.each([
    {
      title: 'with a required trigger and a chain of dependencies',
      schema: {
        type: 'object',
        properties: { a: textProperty, b: textProperty, c: textProperty },
        required: ['a'],
        dependentRequired: { a: ['b'], b: ['c'] },
      },
      valid: [{ a: 'x', b: 'x', c: 'x' }],
      invalid: [{ a: 'x' }, { a: 'x', b: 'x' }, { b: 'x', c: 'x' }],
    },
    {
      title: 'alongside if, then and else',
      schema: {
        ...dependency('b'),
        properties: {
          a: textProperty, b: textProperty, c: textProperty, d: textProperty,
          kind: { enum: ['on', 'off'] },
        },
        required: ['kind'],
        if: { properties: { kind: { const: 'on' } }, required: ['kind'] },
        then: { type: 'object', properties: { c: textProperty }, required: ['c'] },
        else: { type: 'object', properties: { d: textProperty }, required: ['d'] },
      },
      valid: [{ kind: 'on', c: 'x' }, { kind: 'off', a: 'x', b: 'x', d: 'x' }],
      invalid: [
        { kind: 'on', a: 'x', c: 'x' }, { kind: 'off', a: 'x', d: 'x' },
        { kind: 'on', d: 'x' }, { kind: 'off', c: 'x' },
      ],
    },
    {
      title: 'when the else branch excludes a required dependency',
      schema: dependentCondition,
      valid: [{ d: 'x' }, { a: 'x', b: 'x', c: 'x' }],
      invalid: [{ a: 'x', d: 'x' }, { b: 'x', d: 'x' }],
    },
    {
      title: 'when a required trigger makes the else branch impossible',
      schema: { ...dependentCondition, required: ['a'] },
      valid: [{ a: 'x', b: 'x', c: 'x' }],
      invalid: [{ a: 'x', d: 'x' }, { d: 'x' }],
    },
    {
      title: 'on one nested property shared by two allOf members',
      schema: {
        type: 'object',
        allOf: [
          { type: 'object', properties: { item: dependency('b') } },
          { type: 'object', properties: { item: dependency('c') } },
        ],
      },
      valid: [{}, { item: { b: 'x' } }, { item: { a: 'x', b: 'x', c: 'x' } }],
      invalid: [{ item: { a: 'x', b: 'x' } }, { item: { a: 'x', c: 'x' } }],
    },
    {
      title: 'when a mixin and two allOf members share a required nested property',
      schema: {
        type: 'object',
        properties: {
          item: { type: 'object', properties: { id: textProperty }, required: ['id'] },
        },
        allOf: [
          { type: 'object', properties: { item: dependency('b') }, required: ['item'] },
          { type: 'object', properties: { item: dependency('c') }, required: ['item'] },
        ],
      },
      valid: [{ item: { id: 'x' } }, { item: { id: 'x', a: 'x', b: 'x', c: 'x' } }],
      invalid: [
        {},
        { item: { a: 'x', b: 'x', c: 'x' } },
        { item: { id: 'x', a: 'x', c: 'x' } },
      ],
    },
  ])('enforces dependencies $title', async ({ schema, valid, invalid }) => {
    const [group] = await jsonSchemaToTypescript({
      jsoncTextData: JSON.stringify(schema),
      mode: 'singleFile',
      rootSchemaTypeName: 'Example',
      srcFileId: 'dependent-required.json',
    });

    const samples = [...valid, ...invalid].map((value, index) => (
      `const sample${index}: Example = ${JSON.stringify(value)};`
    ));

    const declarations = await group.toString();

    expect([...getErrorLines([...samples, declarations].join('\n'))]).toEqual(
      invalid.map((_, index) => valid.length + index),
    );
  }, compilerTimeout);
});

function getSubsets(names: string[]): string[][] {
  return names.reduce<string[][]>(
    (subsets, name) => [...subsets, ...subsets.map((subset) => [...subset, name])],
    [[]],
  );
}

function toObjectLiteral(names: string[]): string {
  return `{ ${names.map((name) => `${name}: 'x'`).join(', ')} }`;
}

// Type-check the source in memory and report zero-based lines with errors.
function getErrorLines(source: string): Set<number> {
  const fileName = 'dependent-required.ts';
  const options = { noEmit: true, strict: true, target: ScriptTarget.ES2022 };
  const host = createCompilerHost(options);

  const sourceFile = createSourceFile(fileName, source, options.target);
  const getLibraryFile = host.getSourceFile.bind(host);

  host.getSourceFile = (name, ...rest) => (
    name === fileName ? sourceFile : getLibraryFile(name, ...rest)
  );

  const program = createProgram([fileName], options, host);

  return new Set(getPreEmitDiagnostics(program, sourceFile).map(({ start = 0 }) => (
    sourceFile.getLineAndCharacterOfPosition(start).line
  )));
}
