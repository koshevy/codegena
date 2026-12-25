import { createTestingLogger } from '@codegena/oas3-core/logger';
import type { TransitiveNode } from '@codegena/oas3-core/transitive-node';

import {
  extractTransitiveNodesFromSchema,
} from '../extract-transitive-nodes-from-schema';

function parseDiscriminatedSchema(
  schema: object,
  messages: string[] = [],
): TransitiveNode[] {
  return extractTransitiveNodesFromSchema({
    jsoncTextData: JSON.stringify(schema),
    logger: createTestingLogger(messages),
    srcFileId: 'discriminated.json',
  });
}

describe('someOf discriminator', () => {
  it.each(['oneOf', 'anyOf', 'allOf'])(
    'adds a required literal property to inline objects under %s',
    (keyword) => {
      const [node] = parseDiscriminatedSchema({
        [keyword]: [{
          properties: {
            name: { type: 'string' },
            kind: { type: 'string', description: 'Object kind' },
          },
          type: 'object',
        }],
        discriminator: {
          mapping: { cat: '#/' + keyword + '/0' },
          propertyName: 'kind',
        },
      });

      expect(node).toMatchObject({
        referredTransitiveNodes: [{
          properties: {
            kind: {
              annotations: { description: 'Object kind' },
              associatedPropertyName: 'kind',
              isRequired: true,
              rangeOfValues: ['cat'],
              scalarType: 'string',
              source: { jsonPath: ['discriminator', 'mapping', 'cat'] },
              type: 'scalar',
            },
            name: { scalarType: 'string' },
          },
          type: 'structure',
        }],
      });
    },
  );

  it.each([
    { keyword: 'const', cat: { const: 'cat' }, dog: { const: 'dog' } },
    { keyword: 'one-item enum', cat: { enum: ['cat'] }, dog: { enum: ['dog'] } },
  ])(
    'preserves matching $keyword discriminator properties on inline and named branches',
    ({ cat, dog }) => {
      const messages: string[] = [];

      const [node] = parseDiscriminatedSchema({
        components: {
          schemas: {
            Cat: {
              properties: { kind: cat },
              type: 'object',
            },
          },
        },
        discriminator: {
          mapping: { cat: 'Cat', dog: '#/oneOf/1' },
          propertyName: 'kind',
        },
        oneOf: [
          { $ref: '#/components/schemas/Cat' },
          { properties: { kind: dog }, type: 'object' },
        ],
      }, messages);

      expect(node?.referredTransitiveNodes).toMatchObject([
        {
          ref: {
            properties: { kind: { rangeOfValues: ['cat'] } },
            type: 'structure',
          },
          type: 'reference',
        },
        {
          properties: {
            kind: {
              isRequired: false,
              rangeOfValues: ['dog'],
              source: { jsonPath: ['oneOf', '1', 'properties', 'kind'] },
            },
          },
          type: 'structure',
        },
      ]);
      expect(messages).toEqual([]);
    },
  );

  it.each([
    { keyword: 'allOf', otherTag: ['cat', 'dog'], expected: 'reference' },
    { keyword: 'anyOf', otherTag: ['cat'], expected: 'reference' },
    { keyword: 'anyOf', otherTag: ['cat', 'dog'], expected: 'intersection' },
  ])(
    'returns a $expected for a matching $keyword with tag alternatives $otherTag',
    ({ keyword, otherTag, expected }) => {
      const [node] = parseDiscriminatedSchema({
        components: {
          schemas: {
            Cat: {
              [keyword]: [
                { properties: { kind: { const: 'cat' } }, type: 'object' },
                { properties: { kind: { enum: otherTag } }, type: 'object' },
              ],
            },
          },
        },
        discriminator: { mapping: { cat: 'Cat' }, propertyName: 'kind' },
        oneOf: [{ $ref: '#/components/schemas/Cat' }],
      });

      expect(node?.referredTransitiveNodes).toMatchObject([{ type: expected }]);
    },
  );

  it('intersects named references and keeps their targets intact', () => {
    const [node] = parseDiscriminatedSchema({
      components: {
        schemas: {
          Cat: {
            properties: { name: { type: 'string' } },
            type: 'object',
          },
          Animal: {
            allOf: [{
              anyOf: [
                { type: 'string' },
                { $ref: '#/components/schemas/Cat' },
              ],
            }],
          },
        },
      },
      discriminator: {
        mapping: {
          animal: '#/components/schemas/Animal',
          cat: 'Cat',
          kitten: '#/components/schemas/Cat',
        },
        propertyName: 'kind',
      },
      oneOf: [
        { $ref: '#/components/schemas/Cat' },
        { $ref: '#/components/schemas/Animal' },
      ],
    });

    expect(node?.referredTransitiveNodes).toMatchObject([
      {
        referredTransitiveNodes: [
          {
            ref: {
              properties: { name: { scalarType: 'string' } },
              type: 'structure',
            },
            type: 'reference',
          },
          {
            properties: { kind: { isRequired: true, rangeOfValues: ['cat', 'kitten'] } },
          },
        ],
        type: 'intersection',
      },
      {
        referredTransitiveNodes: [
          { ref: { type: 'intersection' }, type: 'reference' },
          { properties: { kind: { isRequired: true, rangeOfValues: ['animal'] } } },
        ],
        type: 'intersection',
      },
    ]);

    const catMember = node?.referredTransitiveNodes?.[0]?.referredTransitiveNodes?.[0];

    expect(catMember).not.toHaveProperty('ref.properties.kind');
  });

  it('uses the component name when a named branch has no explicit mapping', () => {
    const messages: string[] = [];

    const [node] = parseDiscriminatedSchema({
      components: { schemas: { Cat: { type: 'object' } } },
      discriminator: { propertyName: 'kind' },
      oneOf: [
        { $ref: '#/components/schemas/Cat' },
        { type: 'object' },
      ],
    }, messages);

    expect(node?.referredTransitiveNodes).toMatchObject([
      {
        referredTransitiveNodes: [
          { type: 'reference' },
          { properties: { kind: { rangeOfValues: ['Cat'] } } },
        ],
        type: 'intersection',
      },
      { type: 'structure' },
    ]);
    expect(messages).toContainEqual(expect.stringContaining('no discriminator value'));
  });

  it('keeps unsupported mapped branches and reports a warning for each', () => {
    const messages: string[] = [];

    const [node] = parseDiscriminatedSchema({
      components: {
        schemas: {
          Circular: { anyOf: [{ $ref: '#/components/schemas/Circular' }] },
          Count: { type: 'integer' },
        },
      },
      discriminator: {
        mapping: { cycle: 'Circular', count: 'Count', words: '#/anyOf/1' },
        propertyName: 'kind',
      },
      anyOf: [
        { $ref: '#/components/schemas/Count' },
        { items: { type: 'string' }, type: 'array' },
        { $ref: '#/components/schemas/Circular' },
      ],
    }, messages);

    expect(node?.referredTransitiveNodes).toMatchObject([
      { ref: { scalarType: 'integer' }, type: 'reference' },
      { type: 'array' },
      { ref: { type: 'union' }, type: 'reference' },
    ]);
    expect(messages.filter((message) => message.includes('discriminator "kind"')))
      .toHaveLength(3);
  });
});
