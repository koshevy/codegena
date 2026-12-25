import type { TransitiveNode } from '@codegena/oas3-core/transitive-node';
import { reconstructJsonc } from '@codegena/oas3-core/transitive-parser';
import Ajv from 'ajv';
import { parseTree } from 'jsonc-parser';
import { execFileSync } from 'node:child_process';
import { stripTypeScriptTypes } from 'node:module';

import { createGuardCompiler } from './compile-validators';
import { createValidatorModuleLinker } from './link-validator-modules';
import { renderGuards } from './render-guards';

async function runGuard(schema: object, samples: unknown[] | string): Promise<boolean[]> {
  const text = JSON.stringify(schema);
  const tree = parseTree(text);

  if (!tree) {
    throw new Error('Missing tree schema');
  }

  const root: TransitiveNode = {
    type: 'unknown', source: reconstructJsonc(tree, 'tree.json', () => text),
  };

  const plan = { cases: [{ schema: root.source }] };
  const compiler = createGuardCompiler(root.source, new WeakMap([[root, plan]]));

  const validator = await compiler.compileValidator(root.source);
  const module = compiler.renderModule([{ transitiveNode: root }]);

  if (!module) {
    throw new Error('Missing compiled validator');
  }

  const imports = renderGuards({ imports: new Set(), ...module });
  const predicate = renderGuards({ guardName: 'isTree', typeName: 'Tree', validator });
  const values = typeof samples === 'string' ? samples : JSON.stringify(samples);
  const args = ['--disallow-code-generation-from-strings', '--input-type=module', '-'];
  const stdout = execFileSync(process.execPath, args, {
    input: [imports, stripTypeScriptTypes(predicate), module.code,
      `console.log(JSON.stringify(${values}.map(isTree)))`,
    ].join('\n'),
    encoding: 'utf8',
  });

  const outcomes: unknown = JSON.parse(stdout);

  if (!Array.isArray(outcomes)
    || !outcomes.every((value): value is boolean => typeof value === 'boolean')) {
    throw new Error('Expected boolean validation results.');
  }

  return outcomes;
}

describe('AJV validators', () => {
  it('emits extensionless imports for linked validators', () => {
    const linker = createValidatorModuleLinker();
    const compiler = new Ajv({
      inlineRefs: false,
      code: { source: true, esm: true, process: linker.process },
    });

    compiler.addSchema({ type: 'string' }, 'tag');
    compiler.addSchema({ $ref: 'tag' }, 'pet');

    const validator = compiler.getSchema('tag')?.source?.validateName;

    if (!validator) {
      throw new Error('Missing compiled tag validator');
    }

    const toString = async (): Promise<string> => '';

    linker.register(validator.toString(), 'isTag', {
      fileName: 'models/is-tag.ts', groupedItems: [], sourceFile: toString, toString,
    });

    const { imports } = linker.render(compiler, { isPet: 'pet' }, 'models/is-pet.ts');

    expect(imports.map(({ name, path }) => ({ name, path }))).toEqual([
      { name: 'isTag', path: './is-tag' },
    ]);
  });

  it('compiles chained, recursive and escaped references', async () => {
    const schema = {
      title: 'Tree',
      type: 'object',
      properties: { child: { $ref: '#/$defs/Alias' } },
      required: ['child'],
      $defs: {
        'Alias': { $ref: '#/$defs/Leaf~1~0type' },
        'Leaf/~type': {
          type: 'object',
          properties: {
            value: { type: 'integer', minimum: 1 },
            next: { $ref: '#/$defs/Leaf~1~0type' },
          },
          required: ['value'],
        },
      },
    };

    const samples = [
      { child: { value: 2, next: { value: 1 } } },
      { child: { value: 2, next: { value: 0 } } },
      { child: {} },
    ];

    expect(await runGuard(schema, samples)).toEqual([true, false, false]);
  });

  it('applies object and tuple constraints from the schema', async () => {
    const object = { properties: { x: { type: 'string' } }, required: ['x'] };

    const tuple = {
      type: 'array', prefixItems: [{ type: 'string' }, { type: 'integer' }],
      minItems: 2, maxItems: 2,
    };

    expect(await runGuard(object, [{ x: 'ok' }, {}, 42])).toEqual([true, false, true]);
    expect(await runGuard(tuple, [['one', 2], [3, false]])).toEqual([true, false]);
  });

  it('keeps native prefixItems and date-time format semantics', async () => {
    const pair = {
      type: 'array', prefixItems: [{ type: 'string' }, { type: 'number' }],
    };

    const dates = ['2026-01-01T00:00:00Z', '2026-01-01 00:00:00Z'];

    const dateTime = { type: 'string', format: 'date-time' };

    const tuples = [[], ['x', 1], ['x', 1, true]];

    expect(await runGuard(pair, tuples)).toEqual([true, true, true]);
    expect(await runGuard(dateTime, dates)).toEqual([true, true]);
  });

  it('imports the helpers for Unicode length and structural equality', async () => {
    const schema = {
      type: 'object',
      required: ['letter', 'entry'],
      properties: {
        letter: { type: 'string', maxLength: 1 },
        entry: { const: { key: 'a' } },
      },
    };

    expect(await runGuard(schema, [
      { letter: '🚀', entry: { key: 'a' } },
      { letter: '🚀a', entry: { key: 'a' } },
      { letter: '🚀', entry: { key: 'b' } },
    ])).toEqual([true, false, false]);
  });

  it('accepts a Blob for OpenAPI binary data, as its TypeScript type says', async () => {
    const schema = { type: 'string', format: 'binary' };

    const values = '[new Blob(["x"]), "x", {}, new Uint8Array([1])]';

    expect(await runGuard(schema, values)).toEqual([true, false, false, false]);
  });

  it('keeps binary data checks inside objects and next to other variants', async () => {
    const schema = {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        name: { type: 'string' },
      },
      required: ['file'],
    };

    const values = [
      '[{ file: new Blob(["x"]), name: "a" }',
      '{ file: "x" }',
      '{ file: new Blob(["x"]), name: 1 }]',
    ].join(', ');

    expect(await runGuard(schema, values)).toEqual([true, false, false]);
  });

  it('validates draft-06 and minContains on an unversioned schema', async () => {
    const old = {
      $schema: 'http://json-schema.org/draft-06/schema#', type: 'number', const: 1,
    };

    const array = { type: 'array', contains: { type: 'number' }, minContains: 2 };

    expect(await runGuard(old, [1, 2])).toEqual([true, false]);
    expect(await runGuard(array, [[1], [1, 2]])).toEqual([false, true]);
  });

  it('validates schema patterns and patterned property names with RE2JS', async () => {
    const pattern = String.raw`^\u0061[0-9]+$`;
    const schema = {
      type: 'object',
      properties: { code: { type: 'string', pattern } },
      patternProperties: { '^item-[0-9]+$': { type: 'integer' } },
      additionalProperties: false,
    };

    expect(await runGuard(schema, [
      { 'code': 'a12', 'item-1': 1 },
      { code: 'b12' },
      { 'item-1': 'one' },
      { 'item-a': 1 },
    ])).toEqual([true, false, false, false]);
  });

  it('preserves draft-04 exclusive numeric bounds', async () => {
    const schema = {
      $schema: 'http://json-schema.org/draft-04/schema#',
      type: 'number', minimum: 0, exclusiveMinimum: true,
    };

    expect(await runGuard(schema, [1, 0, -1])).toEqual([true, false, false]);
  });
});
