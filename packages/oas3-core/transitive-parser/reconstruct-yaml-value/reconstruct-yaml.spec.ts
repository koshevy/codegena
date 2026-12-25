import { getNodeValue } from 'jsonc-parser';
import { parseDocument } from 'yaml';

import { reconstructYaml } from './reconstruct-yaml';
import {
  isReconstructedArrayJsoncValue,
  isReconstructedObjectJsoncValue,
  isReconstructedScalarJsoncValue,
  type ReconstructedObjectJsoncValue,
  type ReconstructedScalarJsoncValue,
} from '../reconstruct-jsonc-value';

function readObject(value: unknown): ReconstructedObjectJsoncValue {
  if (!isReconstructedObjectJsoncValue(value)) {
    throw new TypeError('Expected a reconstructed object.');
  }

  return value;
}

function readSource(value: ReconstructedScalarJsoncValue): string {
  const { length, offset } = value.node;

  return value.getOriginalFileContent().slice(offset, offset + length);
}

describe('reconstructYaml', () => {
  it('preserves the scalar value, file, and source range', () => {
    const text = '# a comment\r\n"ready" # trailing comment';
    const result: ReconstructedScalarJsoncValue = reconstructYaml(text, 'schema.yaml');

    expect(result).toMatchObject({
      jsonPath: [],
      sourceFileId: 'schema.yaml',
      value: 'ready',
      node: { type: 'string', offset: text.indexOf('"ready"'), length: 7 },
    });
    expect(result.getOriginalFileContent()).toBe(text);
  });

  it('indexes merged properties at their winning source locations', () => {
    const text = [
      'defaults: &defaults',
      '  format: "email"',
      '  required: true',
      'fallback: &fallback { format: uuid, retries: 3 }',
      'sources: &sources [*defaults, *fallback]',
      'entry:',
      '  required: false',
      '  <<: *sources',
      '  "<<": literal',
      'copy: *defaults',
    ].join('\r\n');
    const result = readObject(reconstructYaml(text, 'schema.yaml'));
    const entry = readObject(result.properties['entry']);
    const copy = readObject(result.properties['copy']);

    expect(result.value).toEqual(parseDocument(text, { merge: true }).toJS());
    expect(entry.value).toEqual({
      'format': 'email',
      'required': false,
      'retries': 3,
      '<<': 'literal',
    });
    expect(result.jsonEntries).toEqual(expect.arrayContaining([
      'entry.format', 'entry.required', 'entry.retries', 'copy.format',
    ]));
    expect(entry.jsonEntries).toBeUndefined();
    expect(entry.properties['format'].jsonPath).toEqual(['entry', 'format']);
    expect(readSource(entry.properties['format'])).toBe('"email"');
    expect(readSource(entry.properties['required'])).toBe('false');
    expect(readSource(entry.properties['retries'])).toBe('3');
    expect(readSource(entry.properties['<<'])).toBe('literal');
    expect(readSource(copy)).toBe('*defaults');
    expect(readSource(copy.properties['format'])).toBe('"email"');
    expect(copy.value).toBe(result.properties['defaults'].value);
  });

  it('indexes sources for plain merge keys with an explicit string tag', () => {
    const text = [
      'defaults: &defaults { format: email }',
      'entry:',
      '  !!str <<: *defaults',
      'quoted: { !!str "<<": literal }',
    ].join('\n');

    const result = readObject(reconstructYaml(text, 'schema.yml'));
    const entry = readObject(result.properties['entry']);

    expect(entry.value).toEqual({ format: 'email' });
    expect(readSource(entry.properties['format'])).toBe('email');
    expect(result.properties['quoted'].value).toEqual({ '<<': 'literal' });
  });

  it('keeps an alias to a merge key as an ordinary mapping key', () => {
    const text = [
      'defaults:',
      '  &merge <<: { base: one }',
      'entry:',
      '  *merge : literal',
    ].join('\n');

    const result = readObject(reconstructYaml(text, 'schema.yml'));
    const entry = readObject(result.properties['entry']);

    expect(entry.value).toEqual({ 'Symbol(<<)': 'literal' });
    expect(readSource(entry.properties['Symbol(<<)'])).toBe('literal');
  });

  it('retains cyclic aliases and records the location of the reference', () => {
    const result = reconstructYaml('&root [*root]', 'cycle.yml');

    if (!isReconstructedArrayJsoncValue(result)) {
      throw new TypeError('Expected a reconstructed sequence.');
    }

    const [self] = result.items;

    if (!isReconstructedArrayJsoncValue(self)) {
      throw new TypeError('Expected the alias to reference a reconstructed sequence.');
    }

    expect(self.value).toBe(result.value);
    expect(self.items).toBe(result.items);
    expect(self.jsonPath).toEqual(['0']);
    expect(readSource(self)).toBe('*root');
    expect(result.jsonEntries).toEqual(['0']);

    self.items = [];

    expect(result.items).toHaveLength(1);
  });

  it('keeps a sequence hole left by the reviver', () => {
    const result = reconstructYaml('[keep, drop]', 'schema.yml', {
      reviver: (key, value) => key === '1' ? undefined : value,
    });

    if (!isReconstructedArrayJsoncValue(result)) {
      throw new TypeError('Expected a reconstructed sequence.');
    }

    expect(getNodeValue(result.node)).toStrictEqual(result.value);
    expect(result.items).toHaveLength(2);
    expect(1 in result.items).toBe(false);
  });

  it('retains the properties and location of a cyclic mapping alias', () => {
    const result = readObject(reconstructYaml('&root { self: *root }', 'cycle.yml'));
    const self = readObject(result.properties['self']);

    expect(self.properties).toBe(result.properties);
    expect(self.value).toBe(result.value);
    expect(self.jsonPath).toEqual(['self']);
    expect(readSource(self)).toBe('*root');
  });

  it('keeps native tagged values and parser options', () => {
    const text = [
      '%YAML 1.1',
      '---',
      'enabled: yes',
      'when: !!timestamp 2026-06-01',
      'flags: !!set { one: null, two: null }',
      'ordered: !!omap [ first: 1, second: 2 ]',
      'bytes: !!binary Zm9v',
      'number: 42',
    ].join('\n');

    const options = { intAsBigInt: true };

    const result = readObject(reconstructYaml(text, 'tags.yml', options));

    expect(result.value).toEqual(parseDocument(text, options).toJS());
    expect(result.properties['enabled'].value).toBe(true);
    expect(result.properties['when'].value).toBeInstanceOf(Date);
    expect(result.properties['flags'].value).toEqual(new Set(['one', 'two']));
    expect(result.properties['ordered'].value).toEqual(
      new Map([['first', BigInt(1)], ['second', BigInt(2)]]),
    );
    expect(result.properties['number'].value).toBe(BigInt(42));
  });

  it('preserves a standalone bigint without claiming it is a JSON number', () => {
    const result = reconstructYaml('42', 'number.yml', { intAsBigInt: true });

    expect(result.value).toBe(BigInt(42));
    expect(isReconstructedScalarJsoncValue(result)).toBe(false);
    expect(readSource(result)).toBe('42');
  });

  it('preserves native mapping keys and supports disabling merges', () => {
    const text = '? [x, y]\n: value';
    const options = { mapAsMap: true };

    expect(reconstructYaml(text, 'keys.yml', options).value).toEqual(
      parseDocument(text).toJS(options),
    );
    expect(reconstructYaml('<<: { x: 1 }', 'keys.yml', { merge: false }).value)
      .toEqual({ '<<': { x: 1 } });
  });

  it('reports YAML parse errors with the original offsets', () => {
    const text = 'entry: [unclosed';

    expect(() => reconstructYaml(text, 'broken.yml')).toThrow(expect.objectContaining({
      name: 'YAMLParseError',
      pos: [text.length, text.length + 1],
    }));
  });
});
